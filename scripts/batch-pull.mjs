// 站主用：把 App 裡標了「發布到網站」的紀錄變成網站批次。
// 來源是 App 備份到 Google Drive 的檔案 (電腦版 Drive 會同步成本機資料夾)，這裡不連 Google、不需要任何金鑰。
//
//   npm run batch:pull              開新分支、寫檔、檢查、commit、push、開 PR，最後回到原本的分支
//   npm run batch:pull -- --files   只把檔案寫進目前的資料夾，不碰 git
//
// 找不到備份資料夾時設環境變數 YOGURT_BACKUP_DIR。
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { BACKUP_FILE, DRIVE_FOLDER, parseBackup, photoFileName } from '../src/lib/records/backup.mjs';
import { batchMarkdown, publishProblems, recordToBatch } from '../src/lib/records/publish.mjs';
import { readBatchFiles } from './import-batches-sqlite.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BRANCH_PREFIX = 'batch/';

class Stop extends Error {}

/** 電腦版 Drive 的位置：各磁碟機根目錄下的「我的雲端硬碟/YogurtGuide」。 */
export function findBackupDir(env = process.env) {
	if (env.YOGURT_BACKUP_DIR) return env.YOGURT_BACKUP_DIR;
	for (const letter of 'GHIJKLMNOPQRSTUVWXYZDEF') {
		for (const name of ['我的雲端硬碟', 'My Drive']) {
			const dir = `${letter}:/${name}/${DRIVE_FOLDER}`;
			if (existsSync(join(dir, BACKUP_FILE))) return dir;
		}
	}
	return null;
}

/** 標了發布、網站還沒收過的紀錄。published 是已經收過的 App 紀錄 id。 */
export function selectRecords(records, published) {
	const marked = records.filter((r) => r.publish && !published.has(r.id));
	return {
		ready: marked.filter((r) => !publishProblems(r).length).sort((a, b) => a.startedOn.localeCompare(b.startedOn)),
		incomplete: marked.filter((r) => publishProblems(r).length),
	};
}

/** 寫出 Markdown 與照片。回傳每筆的 id 和要站主看一眼的提醒。 */
export function writeBatches({ records, backupDir, projectDir }) {
	const batchesDir = join(projectDir, 'src', 'content', 'batches');
	const written = [];
	for (const record of records) {
		const { data, notes } = recordToBatch(
			record,
			readBatchFiles(batchesDir).map((b) => b.data),
		);
		// 同一天第二批加 _2，不蓋掉現有的
		const base = `b_Yogurt_${record.startedOn.replaceAll('-', '')}`;
		let id = base;
		for (let n = 2; existsSync(join(batchesDir, `${id}.md`)); n++) id = `${base}_${n}`;
		const photos = [];
		for (const { id: photoId } of record.photos ?? []) {
			const from = join(backupDir, photoFileName(photoId));
			if (!existsSync(from)) {
				notes.push(`少一張照片 (${photoFileName(photoId)} 還沒同步到電腦)`);
				continue;
			}
			const path = `batches/${id}/${String(photos.length + 1).padStart(2, '0')}.jpg`;
			mkdirSync(join(projectDir, 'public', 'batches', id), { recursive: true });
			copyFileSync(from, join(projectDir, 'public', path));
			photos.push(path);
		}
		const { appRecordId, draft, ...rest } = data;
		writeFileSync(join(batchesDir, `${id}.md`), batchMarkdown({ ...rest, ...(photos.length ? { photos } : {}), appRecordId, draft }));
		written.push({ id, notes, data, photos: photos.length });
	}
	return written;
}

function run(command, args, { check = true } = {}) {
	// npm / npx 在 Windows 是 .cmd，要經過 shell (參數都是寫死的)；其他直接執行，參數不會被拆開。
	const options = { cwd: root, encoding: 'utf8' };
	const result = /^np[mx]$/.test(command) ? spawnSync([command, ...args].join(' '), { ...options, shell: true }) : spawnSync(command, args, options);
	if (check && result.status !== 0) throw new Stop(`${command} ${args.join(' ')} 失敗。\n${(result.stderr || result.stdout || result.error?.message || '').trim()}`);
	return (result.stdout ?? '').trim();
}
const git = (...args) => run('git', args);

/** 已經收過的 id：目前的檔案、main，以及還沒合併的 batch/ 分支。 */
function publishedIds() {
	const refs = git('for-each-ref', '--format=%(refname)', `refs/heads/${BRANCH_PREFIX}`, `refs/remotes/origin/${BRANCH_PREFIX}`, 'refs/remotes/origin/main');
	const text = refs
		.split('\n')
		.filter(Boolean)
		.map((ref) => run('git', ['grep', '-h', '^appRecordId:', ref, '--', 'src/content/batches'], { check: false }))
		.join('\n');
	const ids = [...text.matchAll(/appRecordId: "([^"]+)"/g)].map((m) => m[1]);
	return new Set([...ids, ...readBatchFiles(join(root, 'src', 'content', 'batches')).map((b) => b.data.appRecordId)]);
}

function report(written) {
	for (const { id, notes, data, photos } of written) {
		console.log(`  ${id}：${data.cultureName}，凝乳 ${data.setScore}/酸度 ${data.acidityScore}，${data.result}，照片 ${photos} 張`);
		for (const note of notes) console.log(`    ! ${note}`);
	}
}

function main(argv) {
	const filesOnly = argv.includes('--files');
	const backupDir = findBackupDir();
	if (!backupDir || !existsSync(join(backupDir, BACKUP_FILE))) {
		throw new Stop(`找不到備份 ${BACKUP_FILE}。先在 App 備份一次，並確認電腦版 Google Drive 開著、登入同一個帳號。`);
	}
	const backup = parseBackup(readFileSync(join(backupDir, BACKUP_FILE), 'utf8'));
	console.log(`備份：${backupDir} (${new Date(backup.createdAt).toLocaleString('zh-TW', { hour12: false })})`);
	if (!filesOnly) git('fetch', '--quiet', 'origin');
	const { ready, incomplete } = selectRecords(backup.records, publishedIds());
	for (const r of incomplete) console.log(`略過 ${r.cultureName} ${r.startedOn}：還缺 ${publishProblems(r).join('、')}`);
	if (!ready.length) {
		console.log('沒有新的批次要發布。');
		return;
	}
	if (filesOnly) {
		report(writeBatches({ records: ready, backupDir, projectDir: root }));
		console.log('檔案寫好了，還沒 commit。');
		return;
	}

	if (git('status', '--porcelain')) throw new Stop('目前有還沒 commit 的改動，先 commit 或收起來再跑；只想產生檔案就加 -- --files。');
	const original = git('branch', '--show-current') || git('rev-parse', 'HEAD');
	const branch = `${BRANCH_PREFIX}${ready.at(-1).startedOn.replaceAll('-', '')}-${ready.at(-1).id}`;
	git('switch', '--quiet', '--no-track', '-c', branch, 'origin/main');
	try {
		const written = writeBatches({ records: ready, backupDir, projectDir: root });
		report(written);
		console.log('檢查中 (測試與建置)…');
		run('npm', ['test']);
		run('npx', ['astro', 'build']);
		const title = `新增批次 ${written.map((w) => w.id).join('、')}`;
		const body = written.map((w) => [`- ${w.id}：${w.data.cultureName}，凝乳 ${w.data.setScore}/酸度 ${w.data.acidityScore}，${w.data.result}`, ...w.notes.map((n) => `  - 要看一眼：${n}`)].join('\n')).join('\n');
		git('add', '--', 'src/content/batches', 'public/batches');
		git('commit', '--quiet', '-m', title, '-m', body);
		git('push', '--quiet', '-u', 'origin', branch);
		const pr = spawnSync('gh', ['pr', 'create', '--base', 'main', '--head', branch, '--title', title, '--body', body], { cwd: root, encoding: 'utf8' });
		if (pr.status === 0) console.log(`PR 開好了：${pr.stdout.trim()}`);
		else {
			const repo = git('remote', 'get-url', 'origin').replace(/^git@github\.com:/, 'https://github.com/').replace(/\/\/[^/@]+@/, '//').replace(/\.git$/, '');
			console.log(`已經 push。gh 還沒登入，點這個連結開 PR：\n${repo}/compare/main...${branch}?expand=1`);
		}
	} catch (error) {
		throw new Stop(`${error.message}\n停在分支 ${branch}，檔案都還在。修好後自己 commit，或切回 ${original} 後刪掉這個分支再重跑。`);
	}
	git('switch', '--quiet', original);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		main(process.argv.slice(2));
	} catch (error) {
		console.error(error instanceof Stop ? error.message : error);
		process.exitCode = 1;
	}
}
