// Google Drive 備份的規則：備份檔格式、合併、還原。不碰畫面、不碰原生外掛 (Drive 與本機儲存由外面傳進來)，
// 讓 `node --test` 用假的 Drive 直接測。規格見 md/AppPlan.md「第 3 階段」。
import { migrateRecord } from './model.mjs';

export const BACKUP_FORMAT = 'yogurtguide-backup';
export const BACKUP_VERSION = 1;
/** Drive 上的資料夾與檔名。scripts/batch-pull.mjs 也讀這裡，改名要兩邊一起想。 */
export const DRIVE_FOLDER = 'YogurtGuide';
export const BACKUP_FILE = 'yogurtguide-backup.json';
export const photoFileName = (id) => `photo_${id}.jpg`;
const PHOTO_FILE = /^photo_(.+)\.jpg$/;

/** 紀錄用到的照片 id。 */
export const photoIdsOf = (records) => [...new Set(records.flatMap((r) => (r.photos ?? []).map((p) => p.id)))];

/** 讀備份檔。格式不對、或是較新版 App 寫的，一律丟錯 (不能當成空的備份蓋掉)。 */
export function parseBackup(text) {
	let doc;
	try {
		doc = JSON.parse(text);
	} catch {
		throw new Error('Drive 上的備份檔壞了，讀不出來。');
	}
	if (doc?.format !== BACKUP_FORMAT || !Array.isArray(doc.records) || doc.records.some((r) => !r || typeof r.id !== 'string')) {
		throw new Error('Drive 上的檔案不是 YogurtGuide 的備份。');
	}
	if (!(doc.version <= BACKUP_VERSION)) throw new Error('備份是較新版的 App 做的，請先更新 App。');
	return { ...doc, records: doc.records.map(migrateRecord) };
}

/**
 * 合併兩邊的紀錄：同一筆留 updatedAt 較新的，只有一邊有的都留。
 * App 沒有刪除功能，所以「少一筆」一定是還沒還原，不是刪掉：剛重裝的空 App 按備份也不會蓋掉舊資料。
 */
export function mergeRecords(a, b) {
	const out = new Map(a.map((r) => [r.id, r]));
	for (const r of b) {
		const mine = out.get(r.id);
		if (!mine || String(r.updatedAt ?? '') > String(mine.updatedAt ?? '')) out.set(r.id, r);
	}
	return [...out.values()].sort((x, y) => String(x.createdAt ?? '').localeCompare(String(y.createdAt ?? '')) || x.id.localeCompare(y.id));
}

/** 本機比 Drive 少或舊的紀錄 (還原時要寫進來的)。 */
export function recordsToRestore(local, remote) {
	const mine = new Map(local.map((r) => [r.id, r]));
	return remote.filter((r) => !mine.has(r.id) || String(r.updatedAt ?? '') > String(mine.get(r.id).updatedAt ?? ''));
}

async function readRemote(drive) {
	const files = await drive.list();
	const file = files.find((f) => f.name === BACKUP_FILE);
	return { files, file, backup: file ? parseBackup(await drive.readText(file.id)) : null };
}

/**
 * 備份：先和 Drive 上的合併，再上傳。照片先傳、清單最後傳，中途斷線時清單不會指到還沒上傳的照片。
 * @param drive  list / readText / write / trash (src/lib/records/drive.mjs)
 * @param local  records()、photo(id) → Blob|null、settings()
 */
export async function runBackup({ drive, local, now = new Date(), onProgress = () => {} }) {
	const mine = await local.records();
	const { files, file, backup } = await readRemote(drive);
	const records = mergeRecords(mine, backup?.records ?? []);
	const uploaded = new Set(files.map((f) => f.name.match(PHOTO_FILE)?.[1]).filter(Boolean));
	const wanted = photoIdsOf(records);
	const todo = wanted.filter((id) => !uploaded.has(id));
	let photos = 0;
	let missingPhotos = 0;
	for (const [i, id] of todo.entries()) {
		onProgress(`上傳照片 ${i + 1}/${todo.length}`);
		const blob = await local.photo(id);
		if (!blob) {
			missingPhotos++;
			continue;
		}
		await drive.write({ name: photoFileName(id), type: 'image/jpeg', body: blob });
		photos++;
	}
	onProgress('上傳紀錄');
	const doc = {
		format: BACKUP_FORMAT,
		version: BACKUP_VERSION,
		createdAt: now.toISOString(),
		settings: await local.settings(),
		records,
	};
	await drive.write({ id: file?.id, name: BACKUP_FILE, type: 'application/json', body: JSON.stringify(doc) });
	// 紀錄裡已經拿掉的照片：移到 Drive 垃圾桶 (30 天內救得回來)。清單存好才清。
	for (const f of files) {
		const id = f.name.match(PHOTO_FILE)?.[1];
		if (id && !wanted.includes(id)) await drive.trash(f.id);
	}
	return { records: records.length, photos, missingPhotos, onlyOnDrive: recordsToRestore(mine, backup?.records ?? []).length };
}

/** 還原：只補本機沒有的或較舊的，不會刪掉本機資料。照片先存、紀錄後存。 */
export async function runRestore({ drive, local, onProgress = () => {} }) {
	const { files, backup } = await readRemote(drive);
	if (!backup) throw new Error('這個 Google 帳號的 Drive 沒有 YogurtGuide 備份。');
	const mine = await local.records();
	const incoming = recordsToRestore(mine, backup.records);
	const have = new Set(await local.photoIds());
	const byPhoto = new Map(files.map((f) => [f.name.match(PHOTO_FILE)?.[1], f.id]));
	const todo = photoIdsOf(mergeRecords(mine, backup.records)).filter((id) => !have.has(id));
	let photos = 0;
	let missingPhotos = 0;
	for (const [i, id] of todo.entries()) {
		onProgress(`下載照片 ${i + 1}/${todo.length}`);
		if (!byPhoto.has(id)) {
			missingPhotos++;
			continue;
		}
		await local.savePhoto(id, await drive.readBlob(byPhoto.get(id)));
		photos++;
	}
	for (const [i, record] of incoming.entries()) {
		onProgress(`還原紀錄 ${i + 1}/${incoming.length}`);
		await local.saveRecord(record);
	}
	if (backup.settings) await local.restoreSettings(backup.settings);
	return { records: incoming.length, photos, missingPhotos, createdAt: backup.createdAt, total: backup.records.length };
}
