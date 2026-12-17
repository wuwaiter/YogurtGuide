// 淺色/深色：App 設定頁可以選「跟隨系統/淺色/深色」，存在 localStorage。
// <head> 裡有一段同樣規則的小程式 (src/layouts/BaseLayout.astro)，在畫面出來前先套上，避免閃一下。
export const THEME_KEY = 'yogurtguide.theme';
export const THEMES = ['system', 'light', 'dark'];

/** 存的值 → 合法的選項 (亂填或沒填都是跟隨系統)。 */
export function normalizeTheme(value) {
	return THEMES.includes(value) ? value : 'system';
}

/** 實際用的配色：跟隨系統時看系統是不是深色。 */
export function effectiveTheme(choice, systemDark) {
	const theme = normalizeTheme(choice);
	if (theme === 'system') return systemDark ? 'dark' : 'light';
	return theme;
}

export function readTheme() {
	try {
		return normalizeTheme(globalThis.localStorage?.getItem(THEME_KEY));
	} catch {
		return 'system';
	}
}

/** 存起來並套到 <html data-theme>；跟隨系統就拿掉 data-theme，交給 CSS 的 prefers-color-scheme。 */
export function applyTheme(choice, root = globalThis.document?.documentElement) {
	const theme = normalizeTheme(choice);
	try {
		if (theme === 'system') globalThis.localStorage?.removeItem(THEME_KEY);
		else globalThis.localStorage?.setItem(THEME_KEY, theme);
	} catch {
		// 存不了就只套用這一次。
	}
	if (root) {
		if (theme === 'system') delete root.dataset.theme;
		else root.dataset.theme = theme;
	}
	return theme;
}
