// App 紀錄 → 網站批次：欄位換算、食材解析、batch:pull 寫檔。
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { selectRecords, writeBatches } from '../scripts/batch-pull.mjs';
import { readBatchFiles } from '../scripts/import-batches-sqlite.mjs';
import { applyEdit, createRecord } from '../src/lib/records/model.mjs';
import { parseIngredients, publishProblems, recordToBatch } from '../src/lib/records/publish.mjs';

const local = (text) => new Date(text).toISOString();
const finished = (input = {}, patch = {}, parent = null) =>
	applyEdit(
		createRecord(
			{ kind: 'starter', cultureName: '川秀 乳酸菌60菌', source: { type: 'powder', id: 'x', name: 'x' }, startedOn: '2026-12-25', ambientTempC: 20, incubationTempC: 42, device: '保溫小冰箱, 42度', ingredients: '義美全脂鮮奶 400ml、Synlait脫脂奶粉 50 ml、水 250ml', ...input },
			{ parent },
		),
		{ fermentStartAt: local('2026-12-24T23:10:50'), chillStartAt: local('2026-12-25T08:45:10'), doneAt: local('2026-12-25T21:00:00'), set: 8, acidity: 7, textureType: 'set', note: '滑順\n"不酸"', publish: true, ...patch },
	);

test('食材文字拆成網站的欄位', () => {
	assert.deepEqual(parseIngredients('義美全脂鮮奶 400ml、Synlait脫脂奶粉 50 ml、水 250ml、半乳寡糖 5公克'), [
		{ type: 'fresh-milk', brand: '義美全脂', amount: '400ml' },
		{ type: 'milk-powder', brand: 'Synlait脫脂', amount: '50ml' },
		{ type: 'water', amount: '250ml' },
		{ type: 'other', brand: '半乳寡糖', amount: '5g' },
	]);
	assert.deepEqual(parseIngredients('鮮奶\n無糖豆漿 200cc'), [
		{ type: 'fresh-milk', amount: '未記' },
		{ type: 'other', brand: '無糖豆漿', amount: '200ml' },
	]);
	assert.deepEqual(parseIngredients(''), []);
});

test('換成批次：跨午夜的時間、菌名沿用網站寫法、OK/NG', () => {
	const existing = [{ cultureName: '川秀60菌', cultureSource: 'new-powder' }];
	const { data, notes } = recordToBatch(finished(), existing);
	assert.deepEqual(data.ferment, { start: '23:10', end: '08:45', minutes: 575 });
	assert.deepEqual(data.chill, { start: '08:45', end: '21:00', minutes: 735 });
	assert.equal(data.cultureName, '川秀60菌');
	assert.equal(data.cultureSource, 'new-powder');
	assert.equal(data.result, 'OK');
	assert.deepEqual(notes, []);
	assert.equal(recordToBatch(finished({}, { set: 0 }), existing).data.result, 'NG');
});

test('傳代帶代數；自己打的菌名沿用網站的來源，看不出來就提醒', () => {
	const parent = finished();
	const child = recordToBatch(finished({ kind: 'passage' }, {}, parent)).data;
	assert.deepEqual([child.cultureSource, child.cultureGeneration, child.cultureOrigin], ['mother', 1, '傳代第 1 次']);
	const typed = finished({ cultureName: '心樸優格', source: null });
	assert.equal(recordToBatch(typed, [{ cultureName: '心樸優格', cultureSource: 'commercial-yogurt' }]).data.cultureSource, 'commercial-yogurt');
	const unknown = recordToBatch(typed);
	assert.equal(unknown.data.cultureSource, 'other');
	assert.equal(unknown.notes.length, 2);
});

test('沒做完、沒評分的不能發布', () => {
	assert.deepEqual(publishProblems(createRecord({ kind: 'starter', cultureName: 'A' })), ['開始發酵的時間', '移入冷藏的時間', '凝乳分數', '酸度分數', '質地']);
	const wrong = finished({}, { chillStartAt: local('2026-12-24T20:00:00') });
	assert.equal(publishProblems(wrong).length, 1);
	assert.throws(() => recordToBatch(wrong), /還缺/);
});

test('只挑有標記、還沒收過的', () => {
	const [a, b, c, d] = [finished(), finished({}, { publish: false }), finished(), finished({}, { set: '' })];
	const { ready, incomplete } = selectRecords([a, b, c, d], new Set([c.id]));
	assert.deepEqual(ready.map((r) => r.id), [a.id]);
	assert.deepEqual(incomplete.map((r) => r.id), [d.id]);
});

test('寫檔：讀得回來、照片改名、同一天第二批不蓋掉第一批', (t) => {
	const dir = mkdtempSync(join(tmpdir(), 'pull-'));
	t.after(() => rmSync(dir, { recursive: true, force: true }));
	const batches = join(dir, 'src', 'content', 'batches');
	mkdirSync(batches, { recursive: true });
	writeFileSync(join(dir, 'photo_p1.jpg'), 'JPEG');
	const withPhoto = { ...finished(), photos: [{ id: 'gone' }, { id: 'p1' }] };
	const written = writeBatches({ records: [withPhoto, finished()], backupDir: dir, projectDir: dir });
	assert.deepEqual(readdirSync(batches).sort(), ['b_Yogurt_20261225.md', 'b_Yogurt_20261225_2.md']);
	assert.match(written[0].notes.join(), /photo_gone/);
	assert.equal(readFileSync(join(dir, 'public', 'batches', 'b_Yogurt_20261225', '01.jpg'), 'utf8'), 'JPEG');
	const [first] = readBatchFiles(batches);
	assert.deepEqual(first.data.photos, ['batches/b_Yogurt_20261225/01.jpg']);
	assert.equal(first.data.resultOverall, '滑順\n"不酸"');
	assert.equal(first.data.appRecordId, withPhoto.id);
});
