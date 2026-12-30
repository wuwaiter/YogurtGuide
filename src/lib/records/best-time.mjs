// 「這種菌在這個條件下的最佳時間」：從做過的紀錄推算發酵時數。自己的紀錄和站主批次用同一套算法。
// 只比條件接近的 (發酵溫度、室溫)，天冷和天熱的紀錄才不會混在一起。
import { PASS_MIN } from './model.mjs';

/** 條件接近：發酵溫度差 2°C 內、室溫差 4°C 內。 */
export const NEAR_TEMP_C = 2;
export const NEAR_AMBIENT_C = 4;
/** 接近的紀錄至少要幾筆才推算。 */
export const NEAR_MIN = 2;

const round1 = (n) => Math.round(n * 10) / 10;
const score = (s) => s.set + (s.acidity ?? s.set);
/** 有一邊沒記就不能當作接近；兩邊都沒有 (室溫發酵不設發酵溫度)算一樣。 */
const near = (target, value, range) => (target == null || value == null ? target == null && value == null : Math.abs(value - target) <= range);

/**
 * @param {{hours:number, set:number|null, acidity:number|null, tempC:number|null, ambientTempC:number|null}[]} samples 同一種菌的紀錄
 * @param {{tempC?:number|null, ambientTempC?:number|null}} target 這次的條件
 * @returns {{hours:number, count:number, notes:string[]}|null} 資料不夠回傳 null
 */
export function bestTime(samples, { tempC = null, ambientTempC = null } = {}) {
	// 不知道這次的室溫，就分不出天冷天熱，不推算
	if (ambientTempC == null) return null;
	const pool = samples.filter(
		(s) =>
			s.hours != null &&
			// 0 分是完全沒凝或直接放棄，原因可能是菌或溫度，不拿來調時間
			s.set > 0 &&
			s.acidity !== 0 &&
			near(tempC, s.tempC, NEAR_TEMP_C) &&
			near(ambientTempC, s.ambientTempC, NEAR_AMBIENT_C),
	);
	if (pool.length < NEAR_MIN) return null;
	const ok = pool.filter((s) => s.set >= PASS_MIN && (s.acidity == null || s.acidity >= PASS_MIN));
	if (!ok.length) return null;

	const top = Math.max(...ok.map(score));
	const best = ok.filter((s) => score(s) >= top - 1);
	const base = best.reduce((sum, s) => sum + s.hours, 0) / best.length;
	const notes = [`條件接近的 ${pool.length} 次裡，最好的 ${best.length} 次平均 ${round1(base)} 小時`];

	// 發酵更久還是太軟 → 至少比它多 1 小時；發酵更短就太酸 → 至少比它少 1 小時
	const soft = pool.filter((s) => s.set < PASS_MIN && s.hours >= base).map((s) => s.hours);
	const sour = pool.filter((s) => s.acidity != null && s.acidity < PASS_MIN && s.set >= PASS_MIN && s.hours <= base).map((s) => s.hours);
	let hours = base;
	if (soft.length && sour.length) notes.push('接近的紀錄有的太軟、有的太酸，先照平均');
	else if (soft.length) {
		hours = Math.max(...soft) + 1;
		notes.push(`有一次發酵 ${round1(Math.max(...soft))} 小時凝乳還不夠，比它多 1 小時`);
	} else if (sour.length) {
		hours = Math.min(...sour) - 1;
		notes.push(`有一次發酵 ${round1(Math.min(...sour))} 小時就太酸，比它少 1 小時`);
	}
	return { hours, count: pool.length, notes };
}
