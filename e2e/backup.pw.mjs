// 「我的紀錄」的照片與 Google Drive 備份：在瀏覽器裡假裝是 Android App (假的原生橋接、假的 Drive)，走真的畫面。
// 真的 Google 授權只能在手機上測。
import { expect, test } from '@playwright/test';

const APP = 'http://localhost:4330';

/** 假的原生橋接：SQLite 資料放 localStorage (換頁後還在)，GoogleDriveAuth 直接給 token。 */
function fakeNative() {
	const KEY = 'fake.sqlite';
	const load = () => JSON.parse(localStorage.getItem(KEY) ?? '{"records":{},"photos":{}}');
	const handlers = {
		CapacitorSQLite: {
			checkConnectionsConsistency: () => ({ result: false }),
			isConnection: () => ({ result: false }),
			createConnection: () => undefined,
			isDBOpen: () => ({ result: true }),
			open: () => undefined,
			execute: () => ({ changes: { changes: 0 } }),
			query({ statement, values = [] }) {
				const table = load()[statement.includes('photos') ? 'photos' : 'records'];
				const rows = Object.values(table);
				return { values: statement.includes('WHERE id') ? rows.filter((r) => r.id === values[0]) : rows };
			},
			run({ statement, values }) {
				const db = load();
				const table = db[statement.includes('photos') ? 'photos' : 'records'];
				if (statement.startsWith('DELETE')) delete table[values[0]];
				else table[values[0]] = statement.includes('photos') ? { id: values[0], base64: values[1] } : { id: values[0], json: values[1] };
				localStorage.setItem(KEY, JSON.stringify(db));
				return { changes: { changes: 1 } };
			},
		},
		GoogleDriveAuth: { authorize: () => ({ accessToken: 'fake' }), clearToken: () => undefined },
	};
	window.androidBridge = { postMessage() {} };
	window.Capacitor = {
		PluginHeaders: Object.entries(handlers).map(([name, h]) => ({ name, methods: Object.keys(h).map((m) => ({ name: m, rtype: 'promise' })) })),
		nativePromise: async (plugin, method, options) => handlers[plugin][method](options ?? {}),
		nativeCallback: () => '',
	};
	localStorage.setItem('yogurtguide.onboardingSeen', '99');
}

/** 假的 Drive：檔案留在測試程式這邊，等於「雲端」。 */
async function fakeDrive(page) {
	const files = new Map();
	await page.route('https://www.googleapis.com/**', async (route) => {
		const req = route.request();
		const url = new URL(req.url());
		const id = url.pathname.match(/\/files\/([^/]+)$/)?.[1];
		const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
		const json = (body) => route.fulfill({ json: body, headers });
		if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
		if (url.pathname.endsWith('/about')) return json({ user: { emailAddress: 'me@example.com' } });
		if (url.pathname.startsWith('/upload/')) {
			const raw = req.postDataBuffer().toString('latin1');
			const [, metaPart, bodyPart] = raw.split(`--${req.headers()['content-type'].match(/boundary=(.+)$/)[1]}`);
			const fileId = id ?? `f${files.size + 1}`;
			const body = Buffer.from(bodyPart.slice(bodyPart.indexOf('\r\n\r\n') + 4, -2), 'latin1');
			files.set(fileId, { ...files.get(fileId), ...JSON.parse(metaPart.split('\r\n\r\n')[1]), body });
			return json({ id: fileId });
		}
		if (req.method() === 'POST') {
			const fileId = `f${files.size + 1}`;
			files.set(fileId, req.postDataJSON());
			return json({ id: fileId });
		}
		if (id) return route.fulfill({ body: files.get(id).body, headers });
		const inFolder = url.searchParams.get('q').includes('in parents');
		return json({ files: [...files].filter(([, f]) => Boolean(f.parents) === inFolder).map(([fid, f]) => ({ id: fid, name: f.name })) });
	});
	return files;
}

test('加照片 → 備份到 Drive → 重裝 (清空) → 還原', async ({ page }) => {
	await page.addInitScript(fakeNative);
	const cloud = await fakeDrive(page);
	await page.goto(`${APP}/records/index.html#new`);
	await page.locator('input[name=kind][value=starter]').check({ force: true });
	await page.locator('input[name=cultureName]').fill('測試菌');
	await page.getByRole('button', { name: '先存起來' }).click();
	await expect(page.locator('.rec-title')).toContainText('測試菌*0');

	await page.locator('.rec-photos input[type=file]').setInputFiles('public/favicon-32x32.png').catch(async () => {
		// 找不到那張小圖就用頁面截圖當照片
		await page.locator('.rec-photos input[type=file]').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: await page.screenshot() });
	});
	await expect(page.locator('.rec-photos img')).toHaveCount(1);
	// 存評分不能把照片弄掉
	await page.locator('#rec-edit textarea[name=note]').fill('好吃');
	await page.locator('#rec-edit').getByRole('button', { name: '儲存' }).click();
	await expect(page.locator('#rec-saved')).toHaveText('已儲存');

	await page.goto(`${APP}/settings/index.html`);
	await expect(page.locator('#bk-last')).toContainText('有 1 筆還沒備份');
	await page.locator('#bk-backup').click();
	await expect(page.locator('#bk-status')).toHaveText('備份完成：1 筆紀錄，新上傳 1 張照片。');
	await expect(page.locator('#bk-last')).toContainText('me@example.com');
	const names = [...cloud.values()].map((f) => f.name);
	expect(names).toContain('YogurtGuide');
	expect(names).toContain('yogurtguide-backup.json');

	await page.evaluate(() => {
		localStorage.removeItem('fake.sqlite');
		localStorage.removeItem('yogurtguide.lastBackup');
	});
	await page.reload();
	await expect(page.locator('#bk-last')).toHaveText('還沒備份過。');
	await page.locator('#bk-restore').click();
	await expect(page.locator('#bk-status')).toHaveText('還原完成：1 筆紀錄、1 張照片。');
	await expect(page.locator('#bk-last')).not.toContainText('還沒備份');

	await page.goto(`${APP}/records/index.html`);
	await page.locator('.rec-card__main').click();
	await expect(page.locator('textarea[name=note]')).toHaveValue('好吃');
	const img = page.locator('.rec-photos img');
	await expect(img).toHaveCount(1);
	expect(await img.evaluate((el) => el.decode().then(() => el.naturalWidth))).toBeGreaterThan(0);
});

/** 直接放幾筆紀錄進假的 SQLite。 */
function seedRecords() {
	const ago = (h) => new Date(Date.now() - h * 3_600_000).toISOString();
	const base = { schemaVersion: 2, kind: 'starter', generation: 0, parentId: null, lineStartedOn: '2026-12-16', startedOn: '2026-12-16', plannedHours: 8, photos: [], ingredients: '', device: '', note: '', set: null, acidity: null, textureType: null, chillStartAt: null, doneAt: null, hidden: false, createdAt: ago(20), updatedAt: ago(20) };
	const list = [
		{ id: 'over', cultureName: '優比特 500億', phase: 'fermenting', fermentStartAt: ago(18.25) },
		{ id: 'half', cultureName: '川秀 60菌', generation: 2, kind: 'passage', phase: 'fermenting', fermentStartAt: ago(4) },
		{ id: 'plan', cultureName: 'Test', phase: 'planned', fermentStartAt: null },
		{ id: 'ok', cultureName: '優比特 77菌', phase: 'done', fermentStartAt: ago(90), chillStartAt: ago(82), doneAt: ago(70), set: 7, acidity: 9 },
		{ id: 'ng', cultureName: '優比特 50菌', phase: 'done', fermentStartAt: ago(90), chillStartAt: ago(82), doneAt: ago(70), set: 5, acidity: 8 },
	].map((r) => ({ ...base, lineRootId: r.id, ...r }));
	if (!localStorage.getItem('fake.sqlite')) {
		localStorage.setItem('fake.sqlite', JSON.stringify({ photos: {}, records: Object.fromEntries(list.map((r) => [r.id, { id: r.id, json: JSON.stringify(r) }])) }));
	}
}

test('我的紀錄首頁：只有菌名、剩餘時間、進度、一個按鈕；完成的一行一筆', async ({ page }) => {
	await page.addInitScript(fakeNative);
	await page.addInitScript(seedRecords);
	await page.goto(`${APP}/records/index.html`);
	const cards = page.locator('.rec-card');
	await expect(cards).toHaveCount(3);
	const over = cards.filter({ hasText: '優比特 500億' });
	await expect(over.locator('strong')).toHaveText('優比特 500億');
	await expect(over.locator('.rec-left')).toHaveText(/^超過 10h1[456]m$/);
	await expect(over.locator('.rec-bar span')).toHaveAttribute('style', 'width:100%');
	// 開始時間和剩餘時間同一行：窄手機上也不換行、不擠到按鈕
	await expect(over.locator('.rec-start')).toHaveText(/^(昨天 )?\d\d:\d\d 起$/);
	await expect(cards.filter({ hasText: 'Test' }).locator('.rec-start')).toHaveCount(0);
	const viewport = page.viewportSize();
	await page.setViewportSize({ width: 360, height: 740 });
	const fit = await over.evaluate((el) => {
		const box = (s) => el.querySelector(s).getBoundingClientRect();
		return { inside: box('.rec-start').right <= box('.rec-status').right + 0.5, gap: box('.rec-start').left - box('.rec-left').right };
	});
	expect(fit.inside).toBe(true);
	expect(fit.gap).toBeGreaterThan(2);
	await page.setViewportSize(viewport);
	const half = cards.filter({ hasText: '川秀' });
	await expect(half.locator('strong')).toHaveText('川秀 60菌*2');
	await expect(half.locator('.rec-bar span')).toHaveAttribute('style', 'width:50%');
	await expect(page.locator('.rec-row-item').filter({ hasText: '77菌' })).toContainText(/12\/16\s*7\/9\s*OK/);
	await expect(page.locator('.rec-row-item').filter({ hasText: '50菌' })).toContainText('NG');
	await expect(page.locator('.rec')).not.toContainText('菌粉/市售優格');
	const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
	expect(overflow).toBeLessThanOrEqual(1);
	// 按鈕推進階段；新增按鈕只在首頁
	await cards.filter({ hasText: 'Test' }).getByRole('button', { name: '開始發酵' }).click();
	await expect(cards.filter({ hasText: 'Test' }).locator('.rec-left')).toHaveText('還有 8h');
	await page.locator('#rec-add').click();
	await expect(page.locator('#rec-new')).toBeVisible();
	await expect(page.locator('#rec-add')).toBeHidden();
});

test('常用菌粉：菌粉頁點星星，三個清單都排最上面，還會跟著備份與還原', async ({ page }) => {
	await page.addInitScript(fakeNative);
	const cloud = await fakeDrive(page);
	await page.goto(`${APP}/powders/index.html`);
	await expect(page.locator('#fav')).toBeHidden();
	for (const id of ['yobite-50b', 'jarou-730']) await page.locator(`[data-fav=${id}]`).click();
	await expect(page.locator('#fav-list a')).toHaveText(['優比特 500億', '家酪優 730優格菌']);
	await expect(page.locator('[data-fav=yobite-50b]')).toHaveAttribute('aria-pressed', 'true');

	await page.goto(`${APP}/start/index.html`);
	await expect(page.locator('[name=powder]')).toHaveValue('yobite-50b');
	await expect(page.locator('[name=powder] optgroup').first().locator('option')).toHaveCount(2);
	await expect(page.locator('[name=powder] option[value=yobite-50b]')).toHaveCount(1);

	await page.goto(`${APP}/records/index.html#new`);
	await page.locator('input[name=kind][value=starter]').check({ force: true });
	const names = await page.locator('#rec-catalog-list option').evaluateAll((os) => os.slice(0, 2).map((o) => o.value).sort());
	expect(names).toEqual(['優比特 500億', '家酪優 730優格菌'].sort());

	await page.goto(`${APP}/settings/index.html`);
	await page.locator('#bk-backup').click();
	await expect(page.locator('#bk-status')).toContainText('備份完成');
	expect([...cloud.values()].some((f) => f.name === 'yogurtguide-backup.json')).toBe(true);
	// 重裝後先點了別款，再還原：兩邊都在
	await page.evaluate(() => localStorage.setItem('yogurtguide.settings', '{"favorites":["yobite-77"]}'));
	await page.locator('#bk-restore').click();
	await expect(page.locator('#bk-status')).not.toContainText(/備份完成|…|連線中/);
	expect(await page.evaluate(() => JSON.parse(localStorage.getItem('yogurtguide.settings')).favorites)).toEqual(['yobite-77', 'yobite-50b', 'jarou-730']);
	await page.goto(`${APP}/powders/index.html`);
	await page.locator('[data-fav=yobite-77]').click();
	await expect(page.locator('#fav-list a')).toHaveCount(2);
});

test('站主：做完一批 → 發布到網站，標記跟著備份上去；一般使用者看不到按鈕', async ({ page }) => {
	await page.addInitScript(fakeNative);
	const cloud = await fakeDrive(page);
	await page.goto(`${APP}/records/index.html#new`);
	await page.locator('input[name=kind][value=starter]').check({ force: true });
	await page.locator('input[name=cultureName]').fill('川秀 乳酸菌60菌');
	await page.locator('input[name=device]').fill('保溫小冰箱, 42度');
	await page.getByRole('button', { name: '存起來並開始發酵' }).click();
	await expect(page.locator('.rec-title')).toBeVisible();
	await expect(page.locator('#rec-publish')).toHaveCount(0);

	await page.goto(`${APP}/settings/index.html`);
	await page.getByText('站主工具').click();
	await page.locator('#set-owner').check();
	await page.goto(`${APP}/records/index.html`);
	await page.locator('.rec-card__main').click();
	const box = page.locator('#rec-publish');
	await expect(box).toContainText('還缺：移入冷藏的時間、凝乳分數、酸度分數、質地');
	await expect(box.getByRole('button')).toBeDisabled();

	await page.getByText('改其他欄位').click();
	await page.locator('input[name=fermentStartAt]').fill('2026-12-25T01:00');
	await page.locator('input[name=chillStartAt]').fill('2026-12-25T10:30');
	await page.locator('input[name=set]').fill('8');
	await page.locator('input[name=acidity]').fill('7');
	await page.locator('select[name=textureType]').selectOption('set');
	await page.locator('#rec-edit').getByRole('button', { name: '儲存' }).click();
	await box.getByRole('button', { name: '發布到網站' }).click();
	await expect(box.getByRole('status')).toHaveText('已備份到 Google Drive。');
	await expect(box.getByRole('button')).toHaveText('取消發布');
	const backup = JSON.parse([...cloud.values()].find((f) => f.name === 'yogurtguide-backup.json').body.toString());
	expect(backup.records[0]).toMatchObject({ publish: true, device: '保溫小冰箱, 42度', set: 8 });
});
