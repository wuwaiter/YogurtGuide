import test from 'node:test';
import assert from 'node:assert/strict';
import { THEME_KEY, applyTheme, effectiveTheme, normalizeTheme } from '../src/lib/theme.mjs';

test('淺色／深色：亂填當跟隨系統；跟隨系統時看系統設定', () => {
	assert.equal(normalizeTheme('dark'), 'dark');
	assert.equal(normalizeTheme('purple'), 'system');
	assert.equal(normalizeTheme(null), 'system');
	assert.equal(effectiveTheme('system', true), 'dark');
	assert.equal(effectiveTheme('system', false), 'light');
	assert.equal(effectiveTheme('light', true), 'light');
});

test('套用：深色寫進 data-theme 與 localStorage；跟隨系統就都拿掉', () => {
	const store = new Map();
	globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
	const root = { dataset: {} };
	applyTheme('dark', root);
	assert.equal(root.dataset.theme, 'dark');
	assert.equal(store.get(THEME_KEY), 'dark');
	applyTheme('system', root);
	assert.equal(root.dataset.theme, undefined);
	assert.equal(store.has(THEME_KEY), false);
	delete globalThis.localStorage;
});
