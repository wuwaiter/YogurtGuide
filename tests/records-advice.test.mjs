// 「幾點去看」用本機時間，固定成台灣時間，CI 在 UTC 也算得一樣。
process.env.TZ = 'Asia/Taipei';
import assert from 'node:assert/strict';
import test from 'node:test';
import { adjustFromResult, fermentAdvice, sameCulture } from '../src/lib/records/advice.mjs';
import { bestTime } from '../src/lib/records/best-time.mjs';

const site = {
	items: [
		{ id: 'x', failed: true, incubationHours: 14.5 },
		{ id: 'y', failed: false, incubationHours: 8 },
	],
	cultures: [
		{ cultureName: '優比特500億', batchCount: 2, best: { incubationTempC: 42, incubationHours: 8, set: 9, acidity: 6 } },
	],
	hoursBands: [
		{ label: '8 小時以內', count: 6, avgAcidity: 5.8 },
		{ label: '8–11 小時', count: 9, avgAcidity: 4.4 },
		{ label: '超過 11 小時', count: 7, avgAcidity: 4.7 },
	],
};
const noon = new Date('2026-11-16T12:00:00+08:00');
const done = (over) => ({
	id: 'm1',
	phase: 'done',
	kind: 'starter',
	cultureName: '優比特 500億',
	startedOn: '2026-11-10',
	fermentStartAt: '2026-11-10T00:00:00Z',
	chillStartAt: '2026-11-10T07:00:00Z',
	set: 9,
	acidity: 6,
	textureType: 'set',
	...over,
});

test('菌名比對', () => {
	assert.ok(sameCulture('優比特 500億', '優比特500億'));
	assert.ok(sameCulture('川秀60菌', '川秀 60菌 優格粉'));
	assert.ok(!sameCulture('優比特50菌', '優比特500億'));
	assert.ok(!sameCulture('A', 'AB'));
});

test('依成品微調 (酸度是評分，4 分以下偏酸)', () => {
	assert.equal(adjustFromResult(8, { acidity: 3, set: 9 }).hours, 7);
	assert.equal(adjustFromResult(8, { acidity: 7, set: 4 }).hours, 9);
	assert.equal(adjustFromResult(8, { acidity: 6, set: 8 }).hours, 8);
});

test('優先用自己的紀錄，太酸就少 1 小時', () => {
	const a = fermentAdvice(
		{ kind: 'starter', cultureName: '優比特500億', incubationTempC: 42 },
		{ records: [done({ acidity: 3 })], site, now: noon },
	);
	assert.equal(a.confidence, 'mine');
	assert.equal(a.hours, 6);
	assert.ok(a.basis.some((b) => b.source === 'site'));
});

test('沒有自己的紀錄就用站主資料，再沒有用包裝，再沒有用預設', () => {
	const s = fermentAdvice({ kind: 'starter', cultureName: '優比特 500億', incubationTempC: 42 }, { site, now: noon });
	assert.equal(s.confidence, 'site');
	assert.equal(s.hours, 8);
	const p = fermentAdvice(
		{ kind: 'starter', cultureName: '新菌粉', incubationTempC: 42 },
		{ site, pkg: { hours: 6, text: '6–8 小時' }, now: noon },
	);
	assert.equal(p.confidence, 'package');
	assert.equal(p.hours, 6);
	const d = fermentAdvice({ kind: 'kefir', cultureName: '菌粒' }, { now: noon });
	assert.equal(d.confidence, 'default');
	assert.equal(d.hours, 24);
});

test('傳代用上一代時間；溫度不夠多 2 小時並警告', () => {
	const parent = done({ id: 'p', cultureName: '某菌', acidity: 7, set: 8, incubationTempC: 36 });
	const a = fermentAdvice({ kind: 'passage' }, { parent, now: noon });
	assert.equal(a.confidence, 'parent');
	assert.equal(a.hours, 9);
	assert.ok(a.tips.some((t) => t.level === 'warn' && t.text.includes('40–43')));
});

test('Kefir 天冷拉長、天熱縮短', () => {
	assert.equal(fermentAdvice({ kind: 'kefir', cultureName: 'k', ambientTempC: 16 }, { now: noon }).hours, 31);
	assert.equal(fermentAdvice({ kind: 'kefir', cultureName: 'k', ambientTempC: 30 }, { now: noon }).hours, 19);
});

test('超過 8 小時提示酸度；接近失敗時數警告；半夜到時間建議開始時間', () => {
	const late = new Date('2026-11-16T20:00:00+08:00');
	const a = fermentAdvice(
		{ kind: 'starter', cultureName: '新菌', incubationTempC: 42, ingredients: '鮮奶' },
		{ site, pkg: { hours: 14, text: '14 小時' }, now: late },
	);
	assert.equal(a.hours, 14);
	assert.ok(a.tips.some((t) => t.text.includes('酸度平均 5.8 分') && t.text.includes('約 4.4 分')));
	assert.ok(a.tips.some((t) => t.text.includes('14.5 小時失敗')));
	assert.ok(a.tips.some((t) => t.text.includes('脫脂奶粉')));
	const night = fermentAdvice({ kind: 'starter', cultureName: '新菌', incubationTempC: 42 }, { pkg: { hours: 8, text: '' }, now: late });
	assert.ok(night.tips.some((t) => t.text.includes('23:00 開始')));
	assert.ok(night.timing.text.includes('明天 04:00'));
});

const at = (hours, set, acidity, ambientTempC, tempC = 42) => ({ hours, set, acidity, ambientTempC, tempC });
const cold = { tempC: 42, ambientTempC: 20 };

test('個人最佳時間：只比條件接近的，取最好的幾次平均', () => {
	assert.equal(bestTime([at(7, 9, 8, 21), at(8, 8, 8, 19), at(13, 9, 9, 28), at(10, 9, 9, 20, 45)], cold).hours, 7.5);
	// 差太多分的不進平均
	assert.equal(bestTime([at(7, 9, 9, 20), at(12, 6, 6, 20)], cold).hours, 7);
	// 不到 2 筆、不知道室溫、沒記室溫：不推算
	assert.equal(bestTime([at(7, 9, 8, 21), at(8, 9, 8, 28)], cold), null);
	assert.equal(bestTime([at(7, 9, 8, 21), at(8, 9, 8, 21)], { tempC: 42 }), null);
	assert.equal(bestTime([at(7, 9, 8, null), at(8, 9, 8, null)], cold), null);
});

test('個人最佳時間：更久還是太軟就再加 1 小時，更短就太酸就再減 1 小時，0 分不算', () => {
	assert.equal(bestTime([at(7, 8, 8, 21), at(9.5, 5, 8, 20)], cold).hours, 10.5);
	assert.equal(bestTime([at(8, 8, 8, 21), at(7, 8, 4, 20)], cold).hours, 6);
	assert.equal(bestTime([at(8, 8, 8, 21), at(9, 5, 8, 20), at(7, 8, 4, 20)], cold).hours, 8); // 互相矛盾就照平均
	assert.equal(bestTime([at(7, 8, 8, 21), at(9.5, 0, 0, 20)], cold), null);
	assert.equal(bestTime([at(9, 5, 8, 20), at(8, 4, 8, 20)], cold), null); // 沒有成功過
});

test('評分後建議會跟著變：自己的紀錄優先，不夠就用站主的', () => {
	const rec = (id, hours, over) =>
		done({ id, incubationTempC: 42, ambientTempC: 20, acidity: 8, chillStartAt: new Date(Date.parse('2026-11-10T00:00:00Z') + hours * 3_600_000).toISOString(), ...over });
	const draft = { kind: 'starter', cultureName: '優比特500億', incubationTempC: 42, ambientTempC: 20 };
	const before = fermentAdvice(draft, { records: [rec('a', 7), rec('b', 7)], now: noon });
	assert.equal(before.hours, 7); // 已有這麼冷的紀錄，不再加天冷的 1 小時
	const after = fermentAdvice(draft, { records: [rec('a', 7), rec('b', 7), rec('c', 8, { set: 5 })], now: noon });
	assert.equal(after.hours, 9);
	const item = (h) => ({ cultureName: '優比特500億', incubationHours: h, incubationTempC: 42, ambientTempC: 21, set: 9, acidity: 8 });
	const bySite = fermentAdvice(draft, { site: { ...site, items: [item(6), item(7)] }, now: noon });
	assert.equal(bySite.confidence, 'site');
	assert.equal(bySite.hours, 6.5);
});

test('天冷又沒有接近的紀錄：多 1 小時；已有接近的一筆就不加', () => {
	const draft = { kind: 'starter', cultureName: '優比特500億', incubationTempC: 42, ambientTempC: 18 };
	const pkg = { hours: 6, text: '6–8 小時' };
	assert.equal(fermentAdvice(draft, { pkg, now: noon }).hours, 7);
	assert.equal(fermentAdvice({ ...draft, ambientTempC: 21 }, { pkg, now: noon }).hours, 6);
	assert.equal(fermentAdvice(draft, { records: [done({ ambientTempC: 20 })], now: noon }).hours, 7);
	assert.equal(fermentAdvice(draft, { records: [done({ ambientTempC: 28 })], now: noon }).hours, 8);
	assert.ok(fermentAdvice(draft, { pkg, now: noon }).tips.some((t) => t.text.includes('40°C')));
});
