import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { costPer100, devicesFor, marketPer100, packCount, tonightPlan } from '../src/lib/tonight.mjs';

const thermo = { name: '優比特 500億', temperature: '42°C', fermentTime: '4–6 小時' };
const room = { name: '里仁 高優活 DIY 優格粉', temperature: '室溫；27°C 以下改用電鍋保溫', fermentTime: '室溫 20–24 小時；電鍋保溫 15–18 小時' };

test('包數：看得出來才算，看不出來回傳 null', () => {
	assert.equal(packCount('1 克 × 10 小包'), 10);
	assert.equal(packCount('1 克 × 10 小包 × 3 袋'), 30);
	assert.equal(packCount('共 30 克，10 包'), 10);
	assert.equal(packCount('20 條'), 20);
	assert.equal(packCount('共 10 克'), null);
	assert.equal(packCount('30 克/瓶'), null);
	assert.equal(packCount(undefined), null);
});

test('成本：牛奶＋菌粉，人民幣換算，缺一項就不給總價', () => {
	const c = costPer100({ milkPrice: 100, milkPackMl: 1000, milkMl: 1000, powderPrice: 20, packs: 10, currency: 'CNY', cnyRate: 5 });
	assert.equal(c.milk, 100);
	assert.equal(c.powder, 10);
	assert.equal(c.per100, 11);
	const twd = costPer100({ milkPrice: 100, milkPackMl: 1000, milkMl: 500, powderPrice: 200, packs: 10 });
	assert.ok(Math.abs(twd.per100 - 14) < 1e-9);
	assert.equal(costPer100({ milkPrice: 100, milkPackMl: 1000, milkMl: 1000, powderPrice: null, packs: 10 }).per100, null);
	assert.equal(costPer100({ milkPrice: 100, milkPackMl: 1000, milkMl: 0, powderPrice: 200, packs: 10 }).per100, null);
});

test('市售比較：便宜的在前，沒價格的不列', () => {
	const list = marketPer100([{ id: 'a', priceAmount: 150, priceGrams: 500 }, { id: 'b' }, { id: 'c', priceAmount: 80, priceGrams: 500 }]);
	assert.deepEqual(list.map((i) => [i.id, i.per100]), [['c', 16], ['a', 30]]);
});

test('嗜熱菌：用包裝溫度與時間；沒有機器時溫度抓 40°C', () => {
	const plan = tonightPlan({ powder: thermo, device: 'machine', milkMl: 900 });
	assert.equal(plan.tempC, 42);
	assert.equal(plan.hours, 4);
	assert.match(plan.steps[3], /42°C，靜置 4 小時/);
	assert.equal(tonightPlan({ powder: thermo, device: 'improvised', milkMl: 900 }).tempC, 40);
	assert.match(plan.steps[2], /1 包菌粉/);
	// 瓶裝或看不出包數的，不寫「1 包」
	assert.match(tonightPlan({ powder: { ...thermo, packs: null }, milkMl: 900 }).steps[2], /份量照包裝/);
});

test('站主做過的菌：先用站主最好的一次', () => {
	const site = { cultures: [{ cultureName: '優比特500億', batchCount: 3, best: { incubationTempC: 42, incubationHours: 7, set: 9, acidity: 8 } }] };
	const plan = tonightPlan({ powder: thermo, device: 'machine', milkMl: 900 }, { site });
	assert.equal(plan.hours, 7);
	assert.equal(plan.confidence, 'site');
});

test('室溫菌：只能放室溫，不套用優格機的 14 小時上限', () => {
	assert.deepEqual(devicesFor(room), ['room']);
	const plan = tonightPlan({ powder: room, device: 'machine', milkMl: 900 });
	assert.equal(plan.device, 'room');
	assert.equal(plan.tempC, null);
	assert.equal(plan.hours, 20);
	assert.match(plan.steps[1], /接近室溫/);
	assert.doesNotMatch(plan.steps.join(''), /保溫在約/);
	const noTime = tonightPlan({ powder: { name: '佰生優 100億常溫', temperature: '常溫' }, milkMl: 900 });
	assert.match(noTime.basis[0].text, /室溫菌/);
	assert.match(plan.steps[3], /天冷會更久/);
	// 開菲爾沒寫溫度也不能放優格機
	assert.deepEqual(devicesFor({ name: '佰生優 酵母型開菲爾', temperature: '' }), ['room']);
	assert.equal(tonightPlan({ powder: { name: '佰生優 開菲爾', temperature: '常溫，可以不用優格機' }, milkMl: 900 }).hours, 24);
});

test('室溫與自己的紀錄會影響建議', () => {
	const rec = (id, h, over) => ({
		id, phase: 'done', kind: 'starter', cultureName: '優比特 500億', startedOn: '2026-12-01', incubationTempC: 42, ambientTempC: 21,
		fermentStartAt: '2026-12-01T00:00:00Z', chillStartAt: new Date(Date.parse('2026-12-01T00:00:00Z') + h * 3_600_000).toISOString(), set: 8, acidity: 8, ...over,
	});
	const input = { powder: thermo, device: 'machine', milkMl: 900 };
	assert.equal(tonightPlan({ ...input, ambientTempC: 18 }).hours, 5); // 包裝 4 + 天冷 1
	const plan = tonightPlan({ ...input, ambientTempC: 20 }, { records: [rec('a', 7), rec('b', 8)] });
	assert.equal(plan.hours, 7.5);
	assert.equal(plan.confidence, 'mine');
});

test('市售優格的參考價：金額、公克、月份三個要一起寫', () => {
	const dir = new URL('../src/content/market-yogurts/', import.meta.url);
	let priced = 0;
	for (const file of readdirSync(dir)) {
		const text = readFileSync(new URL(file, dir), 'utf8');
		const found = ['priceAmount', 'priceGrams', 'priceAsOf'].filter((k) => new RegExp(`^${k}:`, 'm').test(text));
		assert.ok(found.length === 0 || found.length === 3, file);
		if (found.length) priced++;
	}
	assert.ok(priced >= 5);
});
