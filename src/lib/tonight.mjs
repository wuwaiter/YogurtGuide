// 「今晚做一杯」：選菌粉、牛奶、器材 → 建議時間、步驟、每 100g 成本。不存檔、不碰畫面。
// 發酵時數沿用 records/advice.mjs 的規則，這裡只處理器材溫度、室溫菌與成本。
import { fermentAdvice } from './records/advice.mjs';
import { suggestedHours, suggestedTempC } from './records/model.mjs';

/** 器材。tempC 是沒有包裝溫度時用的保溫溫度；fixed 表示溫度可以設定。 */
export const DEVICES = {
	machine: { label: '優格機', tempC: 42, fixed: true },
	box: { label: '保溫箱/保溫小冰箱', tempC: 42, fixed: true },
	improvised: { label: '沒有機器 (保溫瓶、烤箱、熱水)', tempC: 40, fixed: false },
	room: { label: '直接放室溫', tempC: null, fixed: false },
};

export const MILKS = {
	fresh: { label: '鮮奶', prep: '鮮奶倒進乾淨容器，隔水加熱到約 40°C。沒有溫度計就加熱到微溫、不燙手。' },
	uht: { label: '保久乳', prep: '保久乳倒進乾淨容器，隔水加熱到約 40°C。' },
	powder: { label: '奶粉泡的', prep: '奶粉照包裝比例用溫水泡開、攪到沒有顆粒，放到約 40°C。' },
};

/** 預設值都是假設，畫面上可以改。 */
export const COST_DEFAULTS = { milkPrice: 95, milkPackMl: 936, milkMl: 900, cnyRate: 5 };

/** 包裝寫的包數：`1 克 × 10 小包 × 3 袋`→30、`共 30 克，10 包`→10；看不出來 (`共 10 克`、`30 克/瓶`)回傳 null。 */
export function packCount(packSize) {
	const text = String(packSize ?? '');
	const counts = [...text.matchAll(/(\d+)\s*(?:小包|包|條|袋)/g)].map((m) => Number(m[1]));
	return counts.length ? counts.reduce((a, b) => a * b, 1) : null;
}

const isKefir = (powder) => /開菲爾|克菲爾|kefir/i.test(powder.name ?? '');

/** 室溫菌：包裝寫常溫/室溫，或是開菲爾。放進優格機反而太熱。 */
export function isRoomCulture(powder) {
	return isKefir(powder) || /常溫|室溫/.test(`${powder.temperature ?? ''} ${powder.name ?? ''}`);
}

/** 這包菌粉可以用的器材。 */
export function devicesFor(powder) {
	return isRoomCulture(powder) ? ['room'] : ['machine', 'box', 'improvised'];
}

/**
 * 每 100g 成本。1ml 牛奶當作 1g 成品 (沒有瀝乳清)。
 * 缺數字的項目是 null；兩項都有才有 per100。
 */
export function costPer100({ milkPrice, milkPackMl, milkMl, powderPrice, packs, currency = 'TWD', cnyRate }) {
	const ok = (n) => Number.isFinite(n) && n > 0;
	const milk = ok(milkPrice) && ok(milkPackMl) && ok(milkMl) ? (milkPrice / milkPackMl) * milkMl : null;
	const rate = currency === 'CNY' ? cnyRate : 1;
	const powder = ok(powderPrice) && ok(packs) && ok(rate) ? (powderPrice * rate) / packs : null;
	const total = milk != null && powder != null ? milk + powder : null;
	return { milk, powder, total, per100: total == null ? null : (total / milkMl) * 100 };
}

/** 市售優格每 100g 幾元，便宜的在前；沒有價格的不列。 */
export function marketPer100(items) {
	return items
		.filter((i) => i.priceAmount > 0 && i.priceGrams > 0)
		.map((i) => ({ ...i, per100: (i.priceAmount / i.priceGrams) * 100 }))
		.sort((a, b) => a.per100 - b.per100);
}

/** 時數、依據、提示與步驟。 */
export function tonightPlan({ powder, milk = 'fresh', device, milkMl, ambientTempC = null }, { site = null, records = [], now = new Date() } = {}) {
	const allowed = devicesFor(powder);
	const deviceKey = allowed.includes(device) ? device : allowed[0];
	const room = deviceKey === 'room';
	const tempC = room ? null : DEVICES[deviceKey].fixed ? (suggestedTempC(powder.temperature) ?? DEVICES[deviceKey].tempC) : DEVICES[deviceKey].tempC;
	const pkgHours = suggestedHours(powder.fermentTime);
	const advice = fermentAdvice(
		{ kind: room ? (isKefir(powder) ? 'kefir' : 'mother') : 'starter', cultureName: powder.name, incubationTempC: tempC, ambientTempC },
		{ site, records, pkg: pkgHours == null ? null : { hours: pkgHours, text: powder.fermentTime }, now },
	);
	// 「母菌」是紀錄的分類名稱，在這裡說明成室溫菌比較好懂
	const basis =
		room && advice.confidence === 'default'
			? [{ source: 'default', text: `包裝沒有寫時間，先用室溫菌的一般時間 ${advice.hours} 小時` }, ...advice.basis.slice(1)]
			: advice.basis;
	const tips = advice.tips.filter((t) => !/填上發酵溫度/.test(t.text));
	if (deviceKey === 'improvised') tips.push({ level: 'info', text: '沒有機器時溫度會慢慢下降，時間到還沒凝就再保溫 1–2 小時。' });

	const m = MILKS[milk] ?? MILKS.fresh;
	const steps = [
		'容器和湯匙用熱水燙過、瀝乾。',
		room ? m.prep.replace(/，隔水加熱.*$/, '，放到接近室溫。').replace('放到約 40°C', '放涼到接近室溫') : m.prep,
		`${powder.packs === null ? '菌粉份量照包裝，加到' : '加入 1 包菌粉到'} ${milkMl} ml 牛奶，攪到看不到粉。超過 45°C 先放涼，菌會被燙死。`,
		room ? `蓋好放在室溫，${advice.hours} 小時後去看。天冷會更久，還沒凝就繼續放。` : `${DEVICES[deviceKey].fixed ? `設定 ${tempC}°C` : `保溫在約 ${tempC}°C`}，靜置 ${advice.hours} 小時，中途不要搖晃。`,
		'輕輕傾斜，整塊會動、不會流就是凝固了。移入冷藏至少 8 小時再吃。',
	];
	return { device: deviceKey, tempC, hours: advice.hours, timing: advice.timing.text, confidence: advice.confidence, basis, tips, steps };
}
