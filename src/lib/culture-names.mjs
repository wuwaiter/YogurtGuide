// 菌名的寫法：清單 (菌粉頁)和站主批次對同一種菌用了不同名字時，在這裡對起來。
/** 去空白後的名字 → 批次用的名字。 */
const ALIASES = {
	川秀乳酸菌60菌: '川秀60菌',
	川秀經典老酸奶7菌: '川秀7菌老酸奶',
};

/** 比對與分組用的 key：去空白，再換成批次用的名字。 */
export function cultureKey(name) {
	const key = String(name ?? '').replace(/\s+/g, '');
	return ALIASES[key] ?? key;
}
