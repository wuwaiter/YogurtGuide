// 站主的「發布到網站」：App 紀錄 → 網站批次 (src/content/batches/*.md 的欄位)。
// App 用 publishProblems 檢查能不能發布；電腦上的 scripts/batch-pull.mjs 用 recordToBatch 產生檔案。
import { cultureKey } from '../culture-names.mjs';
import { recordOutcome } from './model.mjs';

/** 還缺什麼才能發布 (空陣列＝可以)。 */
export function publishProblems(r) {
	return [
		!r.fermentStartAt && '開始發酵的時間',
		!r.chillStartAt && '移入冷藏的時間',
		r.fermentStartAt && r.chillStartAt && Date.parse(r.chillStartAt) <= Date.parse(r.fermentStartAt) && '正確的時間 (移入冷藏要晚於開始發酵)',
		r.set == null && '凝乳分數',
		r.acidity == null && '酸度分數',
		!r.textureType && '質地',
	].filter(Boolean);
}

const AMOUNT = /^(.*?)\s*(\d+(?:\.\d+)?)\s*(ml|毫升|cc|g|公克|克|l|公升|kg|湯匙|茶匙|匙|包|顆|杯)\s*(?:\((.*)\))?$/i;
const UNITS = { 毫升: 'ml', cc: 'ml', 公克: 'g', 克: 'g', 公升: 'L', l: 'L' };

/** 「義美全脂鮮奶 400ml、Synlait脫脂奶粉 50ml、水 250ml」→ 批次的 ingredients。 */
export function parseIngredients(text) {
	return String(text ?? '')
		.split(/[、，,；;+＋\n]/)
		.map((s) => s.trim())
		.filter(Boolean)
		.map((item) => {
			const m = item.match(AMOUNT);
			const name = (m ? m[1] : item).trim();
			const unit = m ? m[3].toLowerCase() : '';
			const type = /奶粉/.test(name)
				? 'milk-powder'
				: /^(開水|冷水|溫水|水)$/.test(name)
					? 'water'
					: /奶|乳/.test(name) && !/糖|酪|豆|椰/.test(name)
						? 'fresh-milk'
						: 'other';
			// 畫面會自己加「鮮奶」「奶粉」，品牌裡就不要重複
			const brand = type === 'water' ? '' : type === 'fresh-milk' ? name.replace(/(鮮奶|鮮乳|牛奶|牛乳)$/, '') : type === 'milk-powder' ? name.replace(/奶粉$/, '') : name;
			return {
				type,
				...(brand.trim() ? { brand: brand.trim() } : {}),
				amount: m ? `${m[2]}${UNITS[unit] ?? unit}` : '未記',
				...(m?.[4] ? { note: m[4] } : {}),
			};
		});
}

const p2 = (n) => String(n).padStart(2, '0');
const clock = (iso) => {
	const d = new Date(iso);
	return `${p2(d.getHours())}:${p2(d.getMinutes())}`;
};
/** 兩個時間點之間的一段；用時鐘上看得到的分鐘算，起訖和時數才對得起來。 */
function period(from, to) {
	const minutes = Math.floor(Date.parse(to) / 60_000) - Math.floor(Date.parse(from) / 60_000);
	return minutes > 0 ? { start: clock(from), end: clock(to), minutes } : null;
}

/**
 * @param {object} r 一筆 App 紀錄
 * @param {{ cultureName: string, cultureSource: string }[]} existing 網站現有批次：沿用同一種菌的寫法與來源
 * @returns {{ data: object, notes: string[] }} notes 是要站主看一眼的地方
 */
export function recordToBatch(r, existing = []) {
	const problems = publishProblems(r);
	if (problems.length) throw new Error(`還缺：${problems.join('、')}`);
	const notes = [];
	const same = existing.filter((b) => cultureKey(b.cultureName) === cultureKey(r.cultureName));
	if (!same.length) notes.push(`網站還沒有「${r.cultureName}」的批次，會自成一組`);

	let source;
	if (r.generation > 0) source = 'mother';
	else if (r.source?.type === 'powder') source = 'new-powder';
	else if (r.source?.type === 'market') source = 'commercial-yogurt';
	else source = same.find((b) => b.cultureSource !== 'mother')?.cultureSource ?? 'other';
	if (source === 'other') notes.push('看不出是菌粉還是市售優格，cultureSource 先寫 other');

	const ingredients = parseIngredients(r.ingredients);
	if (!ingredients.length) notes.push('沒有填食材');
	if (ingredients.some((i) => i.amount === '未記')) notes.push('有食材沒有份量，先寫「未記」');
	if (!r.device) notes.push('沒有填器材');

	const chill = r.doneAt ? period(r.chillStartAt, r.doneAt) : null;
	const [y, m, d] = r.startedOn.split('-');
	return {
		notes,
		data: {
			title: `${y}/${m}/${d}`,
			titleEn: r.startedOn,
			date: r.startedOn,
			...(r.ambientTempC != null ? { ambientTempC: r.ambientTempC } : {}),
			...(r.incubationTempC != null ? { incubationTempC: r.incubationTempC } : { incubationTempNote: '室溫' }),
			ferment: period(r.fermentStartAt, r.chillStartAt),
			...(chill ? { chill } : {}),
			equipment: r.device ? { device: r.device } : {},
			ingredients,
			cultureSource: source,
			cultureName: same.at(-1)?.cultureName ?? r.cultureName,
			cultureOrigin: { mother: `傳代第 ${r.generation} 次`, 'new-powder': '菌粉', 'commercial-yogurt': '市售優格當 starter', other: '未記' }[source],
			...(source === 'mother' ? { cultureGeneration: r.generation } : {}),
			setScore: r.set,
			acidityScore: r.acidity,
			result: recordOutcome(r),
			textureType: r.textureType,
			...(r.note ? { resultOverall: r.note } : {}),
			appRecordId: r.id,
			draft: false,
		},
	};
}

/** 批次檔的 frontmatter：和手寫的檔同一種寫法 (每行一欄、物件用單行 JSON)。 */
export function batchMarkdown(data) {
	const lines = Object.entries(data).flatMap(([key, value]) =>
		Array.isArray(value) && typeof value[0] === 'object'
			? [`${key}:`, ...value.map((item) => `  - ${JSON.stringify(item)}`)]
			: [`${key}: ${JSON.stringify(value)}`],
	);
	return `---\n${lines.join('\n')}\n---\n`;
}
