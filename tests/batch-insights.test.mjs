import assert from 'node:assert/strict';
import test from 'node:test';
import {
	batchMetrics,
	formatHours,
	hoursBands,
	summarizeByCulture,
} from '../src/lib/batch-insights.mjs';

test('時數顯示', () => {
	assert.equal(formatHours(9.5), '9h30m');
	assert.equal(formatHours(8), '8h');
	assert.equal(formatHours(350 / 60), '5h50m');
});

const base = { incubationTempC: 42, cultureSource: 'new-powder', textureType: 'set' };
const make = (id, date, name, hours, set, acidity) =>
	batchMetrics(id, {
		...base,
		date,
		cultureName: name,
		ferment: { minutes: hours * 60 },
		setScore: set,
		acidityScore: acidity,
	});

test('菌種整理：失敗不進平均；最好的一次＝凝乳＋酸度最高，同分取較新', () => {
	const items = [
		make('a', '2026-01-01', '菌 A', 8, 8, 8),
		make('b', '2026-01-03', '菌 A', 7, 9, 7),
		make('c', '2026-01-05', '菌A', 14, 0, 6),
		make('d', '2026-01-02', '菌 B', 10, 7, 6),
	];
	const [a, b] = summarizeByCulture(items);
	assert.equal(a.cultureKey, '菌A');
	assert.equal(a.batchCount, 3);
	assert.equal(a.failedCount, 1);
	assert.equal(a.successCount, 2);
	assert.equal(a.avgHours, 7.5);
	assert.equal(a.avgAcidity, 7.5);
	assert.equal(a.bestBatchId, 'b'); // 9+7 = 8+8，同分取較新
	assert.deepEqual(a.best && { set: a.best.set, acidity: a.best.acidity, textureType: a.best.textureType }, { set: 9, acidity: 7, textureType: 'set' });
	assert.equal(b.cultureKey, '菌B');

	const bands = hoursBands(items);
	assert.deepEqual(
		bands.map((x) => x.count),
		[2, 1, 0],
	);
});

test('成功/失敗：凝乳或酸度 5 分以下一定失敗，其餘看 result', () => {
	const base = { date: '2026-01-01', cultureName: '菌', cultureSource: 'new-powder', incubationTempC: 42, ferment: { minutes: 480 }, textureType: 'set' };
	assert.equal(batchMetrics('a', { ...base, setScore: 5, acidityScore: 9, result: 'OK' }).failed, true);
	assert.equal(batchMetrics('a2', { ...base, setScore: 9, acidityScore: 5, result: 'OK' }).failed, true);
	assert.equal(batchMetrics('b', { ...base, setScore: 6, acidityScore: 6, result: 'OK' }).failed, false);
	assert.equal(batchMetrics('c', { ...base, setScore: 8, acidityScore: 8, result: 'NG' }).failed, true);
	assert.equal(batchMetrics('f', { ...base, resultSet: '凝乳完整', result: 'OK' }).failed, false);
	const [s] = summarizeByCulture([
		batchMetrics('a', { ...base, setScore: 5, acidityScore: 0, result: 'NG' }),
		batchMetrics('d', { ...base, setScore: 9, acidityScore: 7, result: 'OK' }),
		batchMetrics('e', { ...base, resultSet: '凝乳完整', result: 'OK' }),
	]);
	assert.equal(s.batchCount, 3);
	assert.equal(s.successCount, 2);
	assert.equal(s.avgSet, 9);
	assert.equal(s.bestBatchId, 'd');
});
