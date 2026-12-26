// Google Drive 備份：用假的 Drive REST 測 (真的 createDrive + 真的合併規則)，不需要 Google 帳號。
import test from 'node:test';
import assert from 'node:assert/strict';
import { BACKUP_FILE, BACKUP_VERSION, mergeRecords, parseBackup, photoFileName, runBackup, runRestore } from '../src/lib/records/backup.mjs';
import { createDrive } from '../src/lib/records/drive.mjs';
import { applyEdit, createRecord, withPhotos } from '../src/lib/records/model.mjs';

/** 假的 Drive：支援這個 App 用到的查詢、multipart 上傳、下載、移到垃圾桶。 */
function fakeGoogle() {
	const files = new Map();
	const state = { files, token: 'good', failUploadOf: null, calls: 0 };
	const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
	state.fetch = async (url, init = {}) => {
		state.calls++;
		if (init.headers.Authorization !== `Bearer ${state.token}`) return json({ error: { message: 'Invalid Credentials' } }, 401);
		const { pathname, searchParams } = new URL(url);
		const method = init.method ?? 'GET';
		const id = pathname.match(/\/files\/([^/]+)$/)?.[1];
		if (pathname.endsWith('/about')) return json({ user: { emailAddress: 'me@example.com' } });
		if (pathname.startsWith('/upload/')) {
			const boundary = init.headers['Content-Type'].match(/boundary=(.+)$/)[1];
			const [, metaPart, bodyPart] = (await init.body.text()).split(`--${boundary}`);
			const meta = JSON.parse(metaPart.split('\r\n\r\n')[1]);
			if (state.failUploadOf && meta.name === state.failUploadOf) return json({ error: { message: 'boom' } }, 500);
			const content = bodyPart.slice(bodyPart.indexOf('\r\n\r\n') + 4, -2);
			const fileId = id ?? `f${files.size + 1}`;
			files.set(fileId, { parents: files.get(fileId)?.parents, ...meta, content, trashed: false });
			return json({ id: fileId });
		}
		if (method === 'POST') {
			const fileId = `f${files.size + 1}`;
			files.set(fileId, { ...JSON.parse(init.body), trashed: false });
			return json({ id: fileId });
		}
		if (method === 'PATCH') {
			Object.assign(files.get(id), JSON.parse(init.body));
			return json({ id });
		}
		if (id) return new Response(files.get(id).content);
		const q = searchParams.get('q');
		const parent = q.match(/'([^']+)' in parents/)?.[1];
		const hits = [...files].filter(([, f]) => !f.trashed && (parent ? f.parents?.includes(parent) : f.mimeType?.endsWith('folder')));
		return json({ files: hits.map(([fid, f]) => ({ id: fid, name: f.name })) });
	};
	state.named = (name) => [...files.values()].filter((f) => f.name === name && !f.trashed);
	return state;
}

function phone(records = [], photos = {}) {
	const r = new Map(records.map((x) => [x.id, x]));
	const p = new Map(Object.entries(photos));
	return {
		r,
		p,
		restored: null,
		records: async () => [...r.values()],
		photoIds: async () => [...p.keys()],
		photo: async (id) => (p.has(id) ? new Blob([p.get(id)]) : null),
		savePhoto: async (id, blob) => void p.set(id, await blob.text()),
		saveRecord: async (x) => void r.set(x.id, x),
		settings: async () => ({ cityId: 'taipei' }),
		async restoreSettings(s) {
			this.restored = s;
		},
	};
}
const driveFor = (g) => createDrive({ getToken: async () => g.token, fetch: g.fetch });
const rec = (name, day) => createRecord({ kind: 'starter', cultureName: name }, { now: new Date(`2026-12-${day}T10:00:00Z`) });

test('備份後在新手機還原：紀錄、照片、設定都回來', async () => {
	const g = fakeGoogle();
	const a = withPhotos(rec('優比特500億', 10), ['p1'], new Date('2026-12-11T00:00:00Z'));
	const b = rec('川秀60菌', 12);
	const old = phone([a, b], { p1: 'JPEG-1' });
	const done = await runBackup({ drive: driveFor(g), local: old });
	assert.deepEqual([done.records, done.photos, done.missingPhotos, done.onlyOnDrive], [2, 1, 0, 0]);

	const fresh = phone();
	const back = await runRestore({ drive: driveFor(g), local: fresh });
	assert.deepEqual([back.records, back.photos, back.missingPhotos], [2, 1, 0]);
	assert.deepEqual(fresh.r.get(a.id), a);
	assert.equal(fresh.p.get('p1'), 'JPEG-1');
	assert.deepEqual(fresh.restored, { cityId: 'taipei' });
});

test('再備份一次：同一個檔更新，不會多出檔案，也不重傳照片', async () => {
	const g = fakeGoogle();
	const p = phone([withPhotos(rec('A', 10), ['p1'])], { p1: 'x' });
	await runBackup({ drive: driveFor(g), local: p });
	const again = await runBackup({ drive: driveFor(g), local: p });
	assert.equal(again.photos, 0);
	assert.equal(g.named(BACKUP_FILE).length, 1);
	assert.equal(g.named('YogurtGuide').length, 1);
});

test('剛重裝的空 App 按到備份，不會蓋掉 Drive 上的紀錄', async () => {
	const g = fakeGoogle();
	await runBackup({ drive: driveFor(g), local: phone([rec('A', 10), rec('B', 11)]) });
	const result = await runBackup({ drive: driveFor(g), local: phone() });
	assert.deepEqual([result.records, result.onlyOnDrive], [2, 2]);
	assert.equal(parseBackup(g.named(BACKUP_FILE)[0].content).records.length, 2);
});

test('同一筆留較新的；還原不會用舊備份蓋掉手機上較新的', async () => {
	const g = fakeGoogle();
	const before = rec('A', 10);
	await runBackup({ drive: driveFor(g), local: phone([before]) });
	const after = applyEdit(before, { set: 8 }, new Date('2026-12-20T00:00:00Z'));
	const p = phone([after]);
	assert.equal((await runRestore({ drive: driveFor(g), local: p })).records, 0);
	assert.equal(p.r.get(before.id).set, 8);
	assert.equal(mergeRecords([before], [after])[0].set, 8);
	assert.equal(mergeRecords([after], [before])[0].set, 8);
});

test('拿掉的照片移到 Drive 垃圾桶', async () => {
	const g = fakeGoogle();
	const a = withPhotos(rec('A', 10), ['p1', 'p2'], new Date('2026-12-11T00:00:00Z'));
	await runBackup({ drive: driveFor(g), local: phone([a], { p1: '1', p2: '2' }) });
	await runBackup({ drive: driveFor(g), local: phone([withPhotos(a, ['p2'])], { p2: '2' }) });
	assert.equal(g.named(photoFileName('p1')).length, 0);
	assert.equal(g.named(photoFileName('p2')).length, 1);
});

test('照片傳到一半失敗：紀錄清單不更新，舊備份保持完整', async () => {
	const g = fakeGoogle();
	const a = rec('A', 10);
	await runBackup({ drive: driveFor(g), local: phone([a]) });
	const before = g.named(BACKUP_FILE)[0].content;
	g.failUploadOf = photoFileName('p9');
	await assert.rejects(runBackup({ drive: driveFor(g), local: phone([withPhotos(a, ['p9'])], { p9: 'x' }) }), /500/);
	assert.equal(g.named(BACKUP_FILE)[0].content, before);
});

test('壞掉、別的格式或較新版的備份檔：丟錯，不覆蓋', async () => {
	assert.throws(() => parseBackup('{oops'), /壞了/);
	assert.throws(() => parseBackup('{"records":[]}'), /不是 YogurtGuide/);
	assert.throws(() => parseBackup(JSON.stringify({ format: 'yogurtguide-backup', version: BACKUP_VERSION + 1, records: [] })), /更新 App/);
	const g = fakeGoogle();
	await runBackup({ drive: driveFor(g), local: phone([rec('A', 10)]) });
	g.named(BACKUP_FILE)[0].content = '{oops';
	await assert.rejects(runBackup({ drive: driveFor(g), local: phone([rec('B', 11)]) }), /壞了/);
	assert.equal(g.named(BACKUP_FILE)[0].content, '{oops');
});

test('Drive 沒有備份時，還原說清楚', async () => {
	await assert.rejects(runRestore({ drive: driveFor(fakeGoogle()), local: phone() }), /沒有 YogurtGuide 備份/);
});

test('token 過期：清掉舊的換新的再試一次；還是不行就說登入失效', async () => {
	const g = fakeGoogle();
	let token = 'expired';
	const dropped = [];
	const drive = createDrive({
		getToken: async () => token,
		dropToken: async (t) => {
			dropped.push(t);
			token = 'good';
		},
		fetch: g.fetch,
	});
	assert.equal(await drive.account(), 'me@example.com');
	assert.deepEqual(dropped, ['expired']);
	const bad = createDrive({ getToken: async () => 'nope', fetch: g.fetch });
	await assert.rejects(bad.account(), /登入失效/);
});
