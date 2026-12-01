// 產生品牌圖檔（2026-12 梅森瓶 logo）：用 Playwright 的 Chromium 把 SVG／HTML 畫成 PNG。
// 改 logo 後重跑：node scripts/brand-assets.mjs（要先 npx playwright install chromium）。
// 產出：
//   public/favicon.svg                         網頁小圖示（深底簡化版）
//   public/brand/og.png                        分享預覽圖 1200×630（淺色格線底）
//   android/.../mipmap-*/ic_launcher*.png      App 圖示（深底；圓形與圓角方形各一套）
//   android/.../mipmap-*/ic_launcher_foreground.png  可調整圖示的前景（透明底，背景色在 values/ic_launcher_background.xml）
//   android/.../drawable*/splash.png           開啟畫面（一律深底）
// 這些是原生資源：改了 App 圖示或開啟畫面，要把 platforms.ts 的 nativeBuild 加 1 並重新上架。
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const res = join(root, 'android', 'app', 'src', 'main', 'res');

const C = {
	dark: '#101214',
	ink: '#16191d',
	light: '#e9e7e2',
	paper: '#f6f7f8',
	grid: '#e6e9ec',
	muted: '#69717a',
	signal: '#c4440f',
	milkLight: '#f1ebdd',
	milkDark: '#ece6d8',
	oat: '#9c7a45',
};

/** 完整版梅森瓶（與 src/components/BrandMark.astro 同一個造型）。 */
function jarFull(stroke, milk) {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30">
<path d="M6.2 17.4c2.8-1.3 4.8 1.2 8.8 0s6-1.3 8.8 0v6.8a2.2 2.2 0 0 1-2.2 2.2H8.4a2.2 2.2 0 0 1-2.2-2.2z" fill="${milk}"/>
<path d="M6.2 17.4c2.8-1.3 4.8 1.2 8.8 0s6-1.3 8.8 0" fill="none" stroke="${stroke}" stroke-width=".8" opacity=".18"/>
<rect x="6.2" y="4" width="17.6" height="1.2" rx=".6" fill="${stroke}"/>
<rect x="5.2" y="5.2" width="19.6" height="3" rx=".9" fill="none" stroke="${stroke}" stroke-width="1.5"/>
<g stroke="${stroke}" stroke-width=".8" stroke-linecap="round" opacity=".5"><line x1="7.2" y1="7.4" x2="8.2" y2="6"/><line x1="10.1" y1="7.4" x2="11.1" y2="6"/><line x1="13" y1="7.4" x2="14" y2="6"/><line x1="15.9" y1="7.4" x2="16.9" y2="6"/><line x1="18.8" y1="7.4" x2="19.8" y2="6"/><line x1="21.7" y1="7.4" x2="22.7" y2="6"/></g>
<path d="M7.4 9.6q7.6 1 15.2 0M7.4 11.1q7.6 1 15.2 0" fill="none" stroke="${stroke}" stroke-width="1" opacity=".55"/>
<path d="M7 12.2H23c1.6 0 2.2 1.3 2.2 2.7v9.4a3.2 3.2 0 0 1-3.2 3.2H8a3.2 3.2 0 0 1-3.2-3.2v-9.4c0-1.4.6-2.7 2.2-2.7z" fill="none" stroke="${stroke}" stroke-width="1.7" stroke-linejoin="round"/>
<g stroke="${stroke}" stroke-width=".9" opacity=".5"><line x1="22" y1="15.2" x2="23.6" y2="15.2"/><line x1="22.6" y1="17.9" x2="23.6" y2="17.9"/><line x1="22" y1="20.6" x2="23.6" y2="20.6"/><line x1="22.6" y1="23.3" x2="23.6" y2="23.3"/></g>
<circle cx="10.6" cy="21.8" r="1.9" fill="${C.oat}"/><circle cx="16.2" cy="23.7" r="1.5" fill="${C.oat}"/><circle cx="17.4" cy="20" r="1.2" fill="${C.oat}"/>
</svg>`;
}

/** 小尺寸簡化版（實心蓋、加粗瓶身、兩顆燕麥）。 */
function jarSmall(stroke, milk) {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30">
<path d="M6.6 17.4c2.7-1.2 4.6 1 8.4 0s5.7-1.2 8.4 0v6.7a2 2 0 0 1-2 2H8.6a2 2 0 0 1-2-2z" fill="${milk}"/>
<rect x="4.8" y="4" width="20.4" height="4.2" rx="1.1" fill="${stroke}"/>
<path d="M7 11.8H23c1.6 0 2.2 1.3 2.2 2.7v9.8a3.2 3.2 0 0 1-3.2 3.2H8a3.2 3.2 0 0 1-3.2-3.2v-9.8c0-1.4.6-2.7 2.2-2.7z" fill="none" stroke="${stroke}" stroke-width="3"/>
<circle cx="11.6" cy="21.6" r="2.8" fill="${C.oat}"/><circle cx="18.4" cy="22.4" r="2.2" fill="${C.oat}"/>
</svg>`;
}

const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

// 1. favicon（SVG，不用畫）
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="14" fill="${C.dark}"/>
<g transform="translate(7 7) scale(1.6667)">${inner(jarSmall(C.light, C.milkDark))}</g>
</svg>
`;
writeFileSync(join(root, 'public', 'favicon.svg'), favicon);

// 字型直接內嵌（data URL）：setContent 的頁面讀不到 file:// 的字型檔。
const font = (file) => `data:font/woff2;base64,${readFileSync(join(root, 'public', 'fonts', file)).toString('base64')}`;
const fontCss = `
@font-face{font-family:"Space Grotesk";font-weight:500;src:url("${font('space-grotesk-latin-500-normal.woff2')}") format("woff2")}
@font-face{font-family:"IBM Plex Mono";font-weight:400;src:url("${font('ibm-plex-mono-latin-400-normal.woff2')}") format("woff2")}
*{margin:0;box-sizing:border-box}html,body{background:transparent}`;

const browser = await chromium.launch();
const page = await browser.newPage();

async function shot(file, width, height, body, { transparent = false } = {}) {
	await page.setViewportSize({ width, height });
	await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}</style></head><body>${body}</body></html>`);
	await page.evaluate(() => document.fonts.ready);
	mkdirSync(dirname(file), { recursive: true });
	writeFileSync(file, await page.screenshot({ type: 'png', omitBackground: transparent, clip: { x: 0, y: 0, width, height } }));
}

// 2. 分享預覽圖
await shot(
	join(root, 'public', 'brand', 'og.png'),
	1200,
	630,
	`<div style="width:1200px;height:630px;position:relative;background:${C.paper};background-image:linear-gradient(${C.grid} 2px,transparent 2px),linear-gradient(90deg,${C.grid} 2px,transparent 2px);background-size:48px 48px;display:flex;align-items:center;gap:56px;padding:0 96px;color:${C.ink}">
<div style="width:280px;height:280px;flex:none">${jarFull(C.ink, C.milkLight).replace('<svg ', '<svg width="280" height="280" ')}</div>
<div><div style="font-family:'Space Grotesk';font-weight:500;font-size:112px;letter-spacing:-4px;line-height:1">yogurtguide</div>
<div style="font-family:'IBM Plex Mono';font-size:34px;color:${C.muted};margin-top:28px">優格製程筆記 · ferment with data</div></div>
<div style="position:absolute;right:48px;bottom:36px;font-family:'IBM Plex Mono';font-size:28px;color:${C.signal}">yogurtguide.wuwaiter.com</div></div>`,
);

// 3. App 圖示（舊式：圓角方形與圓形；深底＋簡化版瓶子）
const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [name, k] of Object.entries(densities)) {
	const size = Math.round(48 * k);
	const jar = Math.round(size * 0.62);
	const icon = (radius) =>
		`<div style="width:${size}px;height:${size}px;border-radius:${radius};background:${C.dark};display:flex;align-items:center;justify-content:center">${jarSmall(C.light, C.milkDark).replace('<svg ', `<svg width="${jar}" height="${jar}" `)}</div>`;
	await shot(join(res, `mipmap-${name}`, 'ic_launcher.png'), size, size, icon(`${Math.round(size * 0.18)}px`), { transparent: true });
	await shot(join(res, `mipmap-${name}`, 'ic_launcher_round.png'), size, size, icon('50%'), { transparent: true });
	// 可調整圖示的前景：108dp 畫布，圖案放在中間 66dp 的安全範圍內（系統會裁成圓形或圓角方形）。
	const fg = Math.round(108 * k);
	const fgJar = Math.round(fg * 0.46);
	await shot(
		join(res, `mipmap-${name}`, 'ic_launcher_foreground.png'),
		fg,
		fg,
		`<div style="width:${fg}px;height:${fg}px;display:flex;align-items:center;justify-content:center">${jarSmall(C.light, C.milkDark).replace('<svg ', `<svg width="${fgJar}" height="${fgJar}" `)}</div>`,
		{ transparent: true },
	);
}
writeFileSync(
	join(res, 'values', 'ic_launcher_background.xml'),
	`<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${C.dark.toUpperCase()}</color>\n</resources>\n`,
);

// 4. 開啟畫面（一律深底，瓶子＋品牌字置中）
const splashes = {
	drawable: [480, 320],
	'drawable-land-mdpi': [480, 320],
	'drawable-land-hdpi': [800, 480],
	'drawable-land-xhdpi': [1280, 720],
	'drawable-land-xxhdpi': [1600, 960],
	'drawable-land-xxxhdpi': [1920, 1280],
	'drawable-port-mdpi': [320, 480],
	'drawable-port-hdpi': [480, 800],
	'drawable-port-xhdpi': [720, 1280],
	'drawable-port-xxhdpi': [960, 1600],
	'drawable-port-xxxhdpi': [1280, 1920],
};
for (const [dir, [w, h]] of Object.entries(splashes)) {
	const s = Math.min(w, h);
	const jar = Math.round(s * 0.26);
	await shot(
		join(res, dir, 'splash.png'),
		w,
		h,
		`<div style="width:${w}px;height:${h}px;background:${C.dark};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${Math.round(s * 0.04)}px;color:${C.light}">
${jarFull(C.light, C.milkDark).replace('<svg ', `<svg width="${jar}" height="${jar}" `)}
<div style="font-family:'Space Grotesk';font-weight:500;font-size:${Math.round(s * 0.07)}px;letter-spacing:-0.02em">yogurtguide</div></div>`,
	);
}

await browser.close();
console.log('[brand] favicon、og.png、App 圖示、開啟畫面都已更新。');
