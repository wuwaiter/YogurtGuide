// App 設定 (只存在這支手機的 localStorage)。畫面在 src/pages/settings.astro。
import { KINDS } from './records/model.mjs';
import { WEATHER_CITIES } from '../data/weather-cities.mjs';

export const SETTINGS_KEY = 'yogurtguide.settings';
export const SNOOZE_MIN_HOURS = 0.5;
export const SNOOZE_MAX_HOURS = 48;

/** 有「延後」按鈕的發酵類型，和它們的預設延後時數。 */
export function snoozeKinds() {
	return Object.entries(KINDS)
		.filter(([, k]) => k.snoozeHours != null)
		.map(([kind, k]) => ({ kind, label: k.label, defaultHours: k.snoozeHours }));
}

/** 延後時數只收 0.5–48、以 0.5 為單位；其他值回傳 null (用預設)。 */
export function cleanSnoozeHours(value) {
	if (value === '' || value == null) return null;
	const n = Math.round(Number(value) * 2) / 2;
	return Number.isFinite(n) && n >= SNOOZE_MIN_HOURS && n <= SNOOZE_MAX_HOURS ? n : null;
}

/** 讀設定 (壞掉的 JSON、未知欄位一律忽略)。 */
export function parseSettings(raw) {
	let data = {};
	try {
		data = JSON.parse(raw ?? '{}') ?? {};
	} catch {
		data = {};
	}
	const snoozeHours = {};
	for (const { kind, defaultHours } of snoozeKinds()) {
		snoozeHours[kind] = cleanSnoozeHours(data.snoozeHours?.[kind]) ?? defaultHours;
	}
	// 天氣城市：只收清單裡有的 id；空白＝不用天氣。
	const cityId = WEATHER_CITIES.some((c) => c.id === data.cityId) ? data.cityId : null;
	// 站主工具：打開後紀錄頁才有「發布到網站」。
	// 常用菌粉的 id (favorites.mjs)；清單裡已經沒有的 id 留著，畫面上自然不會出現。
	const favorites = Array.isArray(data.favorites) ? [...new Set(data.favorites.filter((id) => typeof id === 'string' && id))] : [];
	return { snoozeHours, cityId, owner: data.owner === true, favorites };
}

/** 某類型的延後時數；沒有延後按鈕的類型回傳 null。 */
export function snoozeHoursFor(settings, kind) {
	return KINDS[kind]?.snoozeHours == null ? null : (settings.snoozeHours?.[kind] ?? KINDS[kind].snoozeHours);
}

export function loadSettings() {
	try {
		return parseSettings(globalThis.localStorage?.getItem(SETTINGS_KEY));
	} catch {
		return parseSettings(null);
	}
}

export function saveSettings(settings) {
	globalThis.localStorage?.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
