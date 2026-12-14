// 把批次紀錄的文字欄位轉成數字，並依菌種彙整。
// 網站的批次頁、App 的 batches.json 與第 3 步的發酵建議都用這裡的結果。
// 寫成 .mjs 讓 `node --test` 可以直接測。

/** 發酵溫度：`42` → 42、`約 32 (…)` → 32；寫「微波爐保溫」這類沒有數字的回傳 null。 */
export function parseTempC(value) {
	const m = String(value ?? '').trim().match(/^(?:約\s*)?(\d+(?:\.\d+)?)/);
	return m ? Number(m[1]) : null;
}

/**
 * 發酵時數：取第一個「(9h30m)」；舊格式「11h」「6h (其後…)」取開頭。
 * 冷藏的時數在後面，不會被取到。
 */
export function parseIncubationHours(value) {
	const text = String(value ?? '').trim();
	const paren = text.match(/\((\d+(?:\.\d+)?)h(?:(\d+)m)?\)/);
	const lead = text.match(/^(\d+(?:\.\d+)?)h(?:(\d+)m)?/);
	const m = paren ?? lead;
	if (!m) return null;
	return Number(m[1]) + (m[2] ? Number(m[2]) / 60 : 0);
}

/** 評分換成 10 分制：`8/10` → 8、`3/5` → 6；文字描述回傳 null。 */
export function parseScore10(value) {
	const m = String(value ?? '').trim().match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+)/);
	if (!m || Number(m[2]) === 0) return null;
	return Math.round((Number(m[1]) / Number(m[2])) * 100) / 10;
}

/** 菌種分組用的名稱：只去掉空白，不猜同義字。 */
export function cultureKey(name) {
	return String(name ?? '').replace(/\s+/g, '');
}

/** 凝乳、酸度都是滿分 10；6 分 (含)以上才算成功，5 分以下一律算失敗。 */
export const PASS_MIN = 6;
export const FAILED_SET_MAX = PASS_MIN - 1;

export { TEXTURE_TYPES } from './texture-types.mjs';

/**
 * 成功或失敗：凝乳或酸度 5 分以下一定失敗；其餘看批次的 result (站主判斷，例如有異味而放棄就寫 NG)。
 * 文字描述、沒有分數的早期批次，只看 result。
 */
export function isFailed(data, set, acidity = parseScore10(data.resultAcidity)) {
	if (set != null && set <= FAILED_SET_MAX) return true;
	if (acidity != null && acidity <= FAILED_SET_MAX) return true;
	return data.result === 'NG';
}

/** 一筆的總分：凝乳＋酸度 (滿分 20)；兩個都要有分數。 */
export function totalScore(m) {
	return m.set == null || m.acidity == null ? null : m.set + m.acidity;
}

/** 一筆批次 (content collection 的 data)→ 數字化紀錄。 */
export function batchMetrics(id, data) {
	const set = parseScore10(data.resultSet);
	const acidity = parseScore10(data.resultAcidity);
	return {
		id,
		date: data.date,
		cultureName: data.cultureName.trim(),
		cultureKey: cultureKey(data.cultureName),
		cultureSource: data.cultureSource,
		cultureGeneration: data.cultureGeneration ?? null,
		ambientTempC: parseTempC(data.ambientTempC),
		incubationTempC: parseTempC(data.incubationTempC),
		incubationHours: parseIncubationHours(data.incubationTimeH),
		set,
		acidity,
		textureType: data.textureType ?? null,
		failed: isFailed(data, set, acidity),
	};
}

function avg(values) {
	const nums = values.filter((v) => typeof v === 'number');
	if (!nums.length) return null;
	return Math.round((nums.reduce((a, b) => a + b, 0) / nums.length) * 10) / 10;
}

function range(values) {
	const nums = values.filter((v) => typeof v === 'number');
	if (!nums.length) return null;
	return { min: Math.min(...nums), max: Math.max(...nums) };
}

/**
 * 依菌種彙整。最佳批次＝凝乳＋酸度 (totalScore)最高；同分取較新。
 * 平均、時間範圍與最佳只算成功 (OK)的批次；successCount/batchCount 是成功次數/總次數。
 */
export function summarizeByCulture(metrics) {
	const groups = new Map();
	for (const m of metrics) {
		if (!groups.has(m.cultureKey)) groups.set(m.cultureKey, []);
		groups.get(m.cultureKey).push(m);
	}
	return [...groups.values()]
		.map((items) => {
			const sorted = [...items].sort((a, b) => a.date.localeCompare(b.date));
			const ok = sorted.filter((m) => !m.failed);
			const best = ok
				.filter((m) => totalScore(m) != null)
				.sort((a, b) => totalScore(b) - totalScore(a) || b.date.localeCompare(a.date))[0];
			return {
				cultureKey: sorted[0].cultureKey,
				cultureName: sorted.at(-1).cultureName,
				batchCount: sorted.length,
				successCount: ok.length,
				failedCount: sorted.length - ok.length,
				motherCount: sorted.filter((m) => m.cultureSource === 'mother').length,
				lastDate: sorted.at(-1).date,
				tempC: range(ok.map((m) => m.incubationTempC)),
				hours: range(ok.map((m) => m.incubationHours)),
				avgHours: avg(ok.map((m) => m.incubationHours)),
				avgSet: avg(ok.map((m) => m.set)),
				avgAcidity: avg(ok.map((m) => m.acidity)),
				bestBatchId: best?.id ?? null,
				best: best
					? {
							date: best.date,
							incubationTempC: best.incubationTempC,
							incubationHours: best.incubationHours,
							set: best.set,
							acidity: best.acidity,
							textureType: best.textureType,
						}
					: null,
			};
		})
		.sort((a, b) => b.batchCount - a.batchCount || b.lastDate.localeCompare(a.lastDate));
}

/**
 * 42°C 附近 (40–43)成功批次，依發酵時數分三段看平均凝乳與酸度評分 (酸度評分越低代表越酸)。
 * 給「時間越久越酸」這類結論一個可查的數字。
 */
export function hoursBands(metrics) {
	const pool = metrics.filter(
		(m) => !m.failed && m.incubationHours != null && m.incubationTempC != null && m.incubationTempC >= 40 && m.incubationTempC <= 43,
	);
	const bands = [
		{ label: '8 小時以內', test: (h) => h <= 8 },
		{ label: '8–11 小時', test: (h) => h > 8 && h <= 11 },
		{ label: '超過 11 小時', test: (h) => h > 11 },
	];
	return bands.map(({ label, test }) => {
		const items = pool.filter((m) => test(m.incubationHours));
		return {
			label,
			count: items.length,
			avgSet: avg(items.map((m) => m.set)),
			avgAcidity: avg(items.map((m) => m.acidity)),
		};
	});
}

/** 1.5 → `1h30m`、8 → `8h` */
export function formatHours(h) {
	if (h == null) return '—';
	const whole = Math.floor(h);
	const mins = Math.round((h - whole) * 60);
	return mins ? `${whole}h${mins}m` : `${whole}h`;
}
