// 淺色/深色：配色跟著系統、文字對比夠 (WCAG AA 4.5:1)、App 設定頁可以手動切換。
import { expect, test } from '@playwright/test';

const SITE = 'http://localhost:4321/YogurtGuide/';
const APP = 'http://localhost:4330';

/** 在頁面裡算兩個元素顏色的對比 (文字色 vs 實際看到的背景色)。 */
async function contrasts(page, selectors) {
	return page.evaluate((sels) => {
		const rgb = (c) => (c.match(/[\d.]+/g) ?? []).slice(0, 4).map(Number);
		const lum = ([r, g, b]) => {
			const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
			return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
		};
		const bgOf = (el) => {
			for (let n = el; n; n = n.parentElement) {
				const c = rgb(getComputedStyle(n).backgroundColor);
				if (c.length === 3 || (c.length === 4 && c[3] > 0.9)) return c.slice(0, 3);
			}
			return rgb(getComputedStyle(document.body).backgroundColor).slice(0, 3);
		};
		const out = {};
		for (const sel of sels) {
			const el = document.querySelector(sel);
			if (!el) continue;
			const a = lum(rgb(getComputedStyle(el).color));
			const b = lum(bgOf(el));
			out[sel] = Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100;
		}
		return out;
	}, selectors);
}

test('配色跟著系統：深色時背景是深的，淺色時是淺的', async ({ page }, info) => {
	await page.goto(SITE);
	const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
	expect(bg).toBe(info.project.name === 'dark' ? 'rgb(16, 18, 20)' : 'rgb(246, 247, 248)');
});

for (const path of ['', 'start/', 'library/', 'powders/', 'batches/', 'cultures/species/', 'market/']) {
	test(`文字對比 /${path}`, async ({ page }) => {
		await page.goto(SITE + path);
		const result = await contrasts(page, ['body', '.meta', '.page-lead', '.data-line', '.result-badge.is-ok', '.result-badge.is-ng', '.hero__sub', 'th', '.nav a', '.hero__btn', '.start-plan ul', '.fav-btn', '.start-cost .is-mine td']);
		for (const [sel, ratio] of Object.entries(result)) expect(ratio, `${sel} 對比 ${ratio}`).toBeGreaterThanOrEqual(4.5);
	});
}

test('App 設定頁：選深色立刻套用，重開還是深色；選跟隨系統就拿掉', async ({ page }) => {
	await page.goto(`${APP}/settings/index.html`);
	await page.locator('input[name=theme][value=dark]').check();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(16, 18, 20)');
	await page.locator('input[name=theme][value=system]').check();
	await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.+/);
});
