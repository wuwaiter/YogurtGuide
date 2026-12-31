import assert from 'node:assert/strict';
import test from 'node:test';
import { favoritesFirst, loadFavorites, mergeFavorites, toggleFavorite } from '../src/lib/favorites.mjs';
import { fermentProgress, shortDate, shortLeft, shortName, shortStart } from '../src/lib/records/model.mjs';
import { loadSettings, parseSettings, saveSettings } from '../src/lib/settings.mjs';

test('常用菌粉：加入、拿掉，不動到其他設定；壞資料忽略', () => {
	const store = new Map();
	globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
	saveSettings({ ...loadSettings(), cityId: 'tw-taipei', owner: true });
	assert.deepEqual(loadFavorites(), []);
	assert.deepEqual(toggleFavorite('a'), ['a']);
	assert.deepEqual(toggleFavorite('b'), ['a', 'b']);
	assert.deepEqual(toggleFavorite('a'), ['b']);
	assert.equal(loadSettings().cityId, 'tw-taipei');
	assert.equal(loadSettings().owner, true);
	assert.deepEqual(parseSettings('{"favorites":["x",1,null,"x",""]}').favorites, ['x']);
	assert.deepEqual(parseSettings('{"favorites":"x"}').favorites, []);
});

test('常用的排最前面，其餘順序不變；還原是合併', () => {
	assert.deepEqual(favoritesFirst([{ id: 'a' }, { id: 'b' }, { id: 'c' }], ['c']).map((i) => i.id), ['c', 'a', 'b']);
	assert.deepEqual(mergeFavorites(['a'], ['b', 'a']), ['a', 'b']);
});

test('首頁短寫法：名稱、日期、剩餘時間、進度', () => {
	assert.equal(shortName({ cultureName: '優比特 500億', generation: 0 }), '優比特 500億');
	assert.equal(shortName({ cultureName: '優比特 500億', generation: 2 }), '優比特 500億*2');
	assert.equal(shortDate({ startedOn: '2026-12-06' }), '12/6');
	assert.equal(shortLeft(200), '還有 3h20m');
	assert.equal(shortLeft(120), '還有 2h');
	assert.equal(shortLeft(-614), '超過 10h14m');
	assert.equal(shortLeft(-5), '超過 5m');
	const r = { phase: 'fermenting', fermentStartAt: '2026-12-30T00:00:00Z', plannedHours: 8 };
	assert.equal(fermentProgress(r, new Date('2026-12-30T04:00:00Z')), 50);
	assert.equal(fermentProgress(r, new Date('2026-12-30T20:00:00Z')), 100);
	assert.equal(fermentProgress({ ...r, phase: 'chilling' }), null);
});

test('首頁開始時間：今天只寫時間，昨天寫昨天，更早寫日期，還沒開始不寫', () => {
	const now = new Date(2027, 0, 1, 10, 0);
	const at = (...a) => shortStart({ fermentStartAt: new Date(...a).toISOString() }, now);
	assert.equal(at(2027, 0, 1, 8, 5), '08:05 起');
	assert.equal(at(2026, 11, 31, 23, 30), '昨天 23:30 起');
	assert.equal(at(2026, 11, 30, 23, 30), '12/30 23:30 起');
	assert.equal(shortStart({ fermentStartAt: null }, now), '');
});
