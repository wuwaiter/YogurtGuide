// 常用菌粉：存菌粉 id，放在 App 設定裡 (settings.mjs 的 favorites)，所以會跟著 Google Drive 備份。
// 網站上點的只存在那個瀏覽器。
import { loadSettings, saveSettings } from './settings.mjs';

export function loadFavorites() {
	return loadSettings().favorites;
}

/** 加入或拿掉常用；回傳新的清單。存不進去會丟錯，由畫面處理。 */
export function toggleFavorite(id) {
	const settings = loadSettings();
	const favorites = settings.favorites.includes(id) ? settings.favorites.filter((f) => f !== id) : [...settings.favorites, id];
	saveSettings({ ...settings, favorites });
	return favorites;
}

/** 常用的排最前面，其餘順序不變。 */
export function favoritesFirst(items, favorites, idOf = (item) => item.id) {
	const isFav = (item) => favorites.includes(idOf(item));
	return [...items.filter(isFav), ...items.filter((item) => !isFav(item))];
}

/** 還原備份：手機上已有的留著，只補備份裡多的。 */
export function mergeFavorites(current, backup) {
	return [...new Set([...current, ...backup])];
}
