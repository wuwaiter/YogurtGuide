// 網站 (dist/，base /YogurtGuide/)的畫面檢查：手機尺寸 (Pixel 7)。
import { expect, test } from '@playwright/test';

const SITE = 'http://localhost:4321/YogurtGuide/';
const PAGES = ['', 'start/', 'library/', 'batches/', 'cultures/species/', 'cultures/', 'powders/', 'market/', 'pairing/', 'methods/', 'glossary/', 'about/', 'privacy/', 'licenses/'];

/** 收集頁面上的 JS 錯誤與 console.error (瀏覽器自動要的 /favicon.ico 不算)。 */
function watchErrors(page) {
	const errors = [];
	page.on('pageerror', (err) => errors.push(err.message));
	page.on('console', (msg) => {
		if (msg.type() === 'error' && !/favicon\.ico/.test(msg.location().url ?? '')) errors.push(msg.text());
	});
	page.on('response', (res) => {
		if (res.status() >= 400 && !res.url().endsWith('/favicon.ico')) errors.push(`${res.status()} ${res.url()}`);
	});
	return errors;
}

for (const path of PAGES) {
	test(`網站 /${path}：打得開、沒有錯誤、手機上不用左右捲`, async ({ page }) => {
		const errors = watchErrors(page);
		const res = await page.goto(SITE + path);
		expect(res.status()).toBe(200);
		await page.waitForLoadState('networkidle');
		expect(errors).toEqual([]);
		const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
		expect(overflow).toBeLessThanOrEqual(1);
	});
}

test('首頁按「今晚做一杯」：選菌粉就有時間、步驟與成本，室溫菌只能放室溫', async ({ page }) => {
	const errors = watchErrors(page);
	await page.goto(SITE);
	await page.getByRole('link', { name: '今晚做一杯' }).click();
	await expect(page).toHaveURL(/\/start\/$/);
	const plan = page.locator('#start-plan');
	await expect(plan.locator('ol li')).toHaveCount(5);
	await page.locator('[name=powder]').selectOption('yobite-50b');
	await expect(plan).toContainText('42°C');
	// 牛奶 100 元/1000ml、菌粉 200 人民幣 ÷ 10 包 × 5 → 每 100g 10 + 100/900*100 = 21.1
	await page.locator('.start-cost summary').click();
	for (const [name, value] of [['milkPrice', '100'], ['milkPackMl', '1000'], ['powderPrice', '200'], ['packs', '10'], ['cnyRate', '5']]) {
		await page.locator(`[name=${name}]`).fill(value);
	}
	await expect(page.locator('#cost-result')).toContainText('NT$21.1');
	await expect(page.locator('#cost-rows .is-mine')).toHaveCount(1);
	await page.locator('[name=powder]').selectOption('leezen-diy');
	await expect(page.locator('[name=device] option')).toHaveText(['直接放室溫']);
	await expect(plan.locator('.start-plan__main')).toContainText('室溫');
	await page.locator('[name=powder]').selectOption('chuanxiu-16');
	await expect(page.locator('#cost-result')).toContainText('缺價格或包數');
	expect(errors).toEqual([]);
});

/** 假的天氣：臺北市接下來 72 小時都是 18°C。 */
function mockWeather(page, temp = 18) {
	const start = Math.floor(Date.now() / 3_600_000) * 3600;
	return page.route('https://yogurtguide.wuwaiter.com/weather.json', (route) =>
		route.fulfill({
			headers: { 'Access-Control-Allow-Origin': '*' },
			json: { schemaVersion: 1, generatedAt: new Date().toISOString(), cities: { 'tw-taipei': { start, temps: Array(72).fill(temp) } } },
		}),
	);
}

test('今晚做一杯：選城市帶入室溫，天冷時間變長；自己改過不蓋掉；重開還記得城市', async ({ page }) => {
	const errors = watchErrors(page);
	await mockWeather(page);
	await page.goto(SITE + 'start/');
	await page.locator('[name=powder]').selectOption('chuanxiu-16'); // 沒有站主紀錄，包裝 6 小時
	const hours = page.locator('.start-plan__main strong');
	await expect(hours).toHaveText('6');
	await page.locator('[name=cityId]').selectOption('tw-taipei');
	await expect(page.locator('[name=ambientTempC]')).toHaveValue('18');
	await expect(hours).toHaveText('7');
	await expect(page.locator('#start-weather a')).toHaveText('Data from MET Norway');
	await page.locator('[name=ambientTempC]').fill('24');
	await expect(hours).toHaveText('6');
	await page.reload();
	await expect(page.locator('[name=cityId]')).toHaveValue('tw-taipei');
	await expect(page.locator('[name=ambientTempC]')).toHaveValue('18');
	await page.locator('[name=cityId]').selectOption('');
	await expect(page.locator('[name=ambientTempC]')).toHaveValue('');
	expect(errors).toEqual([]);
});

test('今晚做一杯：拿不到天氣時說清楚，還是能用', async ({ page }) => {
	await page.route('https://yogurtguide.wuwaiter.com/weather.json', (route) => route.abort());
	await page.goto(SITE + 'start/');
	await page.locator('[name=cityId]').selectOption('tw-taipei');
	await expect(page.locator('#start-weather')).toContainText('請自己填室溫');
	await expect(page.locator('#start-plan ol li')).toHaveCount(5);
});

test('導覽只有三個，資料頁都從「查資料」進得去、回得來', async ({ page }) => {
	await page.goto(SITE + 'library/');
	await expect(page.locator('nav.nav a')).toHaveText(['開始做', '批次實驗', '查資料']);
	const hrefs = await page.locator('main .list-item').evaluateAll((as) => as.map((a) => a.href));
	expect(hrefs.length).toBe(7);
	for (const href of hrefs) {
		await page.goto(href);
		await expect(page.locator('nav.nav a[aria-current=page]')).toHaveText('查資料');
		await expect(page.locator('.library-back a')).toBeVisible();
		// 標題底線還在 (加了「← 查資料」不能弄掉內頁標題的樣式)
		expect(await page.locator('.page-title').evaluate((el) => getComputedStyle(el).borderBottomWidth)).not.toBe('0px');
	}
});

test('批次實驗：手機上表格每格的欄名對得上表頭、OK/NG 標籤都在', async ({ page }) => {
	await page.goto(SITE + 'batches/');
	const table = page.locator('table.stack-table').first();
	const heads = await table.locator('thead th').allTextContents();
	const labels = await table.locator('tbody tr').first().locator('td').evaluateAll((tds) => tds.map((td) => td.dataset.label));
	expect(labels).toEqual(heads.map((h) => h.trim()));
	// 欄名顯示在內容上方，不疊在一起
	const cell = table.locator('tbody tr').first().locator('td').nth(1);
	expect(await cell.evaluate((td) => getComputedStyle(td, '::before').display)).toBe('block');
	const badges = await page.locator('#logs .result-badge').count();
	expect(badges).toBe(await page.locator('#logs li').count());
});

test('市售優格：包裝圖可以換張、點開全螢幕放大', async ({ page }) => {
	const errors = watchErrors(page);
	await page.goto(SITE + 'market/');
	const pack = page.locator('[data-pack]').filter({ has: page.locator('[data-pack-next]') }).first();
	await pack.scrollIntoViewIfNeeded();
	await expect(pack.locator('[data-pack-count]')).toHaveText(/^1 \/ \d+$/);
	await pack.locator('[data-pack-next]').click();
	await expect(pack.locator('[data-pack-count]')).toHaveText(/^2 \/ \d+$/);
	// 等滑動動畫停下來再點 (照片還在移動時點，PhotoSwipe 關閉動畫會對不到縮圖位置)
	await page.waitForTimeout(600);
	await pack.locator('.pack-slide.is-active').click();
	await expect(page.locator('.pswp--open')).toBeVisible();
	await page.waitForTimeout(500); // 等放大動畫播完 (播放中按關閉會被忽略)
	await page.locator('.pswp__button--close').click();
	await expect(page.locator('.pswp')).toHaveCount(0, { timeout: 10_000 });
	expect(errors).toEqual([]);
});
