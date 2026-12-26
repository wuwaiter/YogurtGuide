import type { CollectionEntry } from 'astro:content';
import { formatHours } from './batch-insights.mjs';

type BatchData = CollectionEntry<'batches'>['data'];

/** `2026-08-01` → `2026/08/01` */
export function formatBatchDate(isoDate: string): string {
	return isoDate.replaceAll('-', '/');
}

/** `2026-08-01` → `2026.08.01`(field note 用) */
export function formatBatchDateDots(isoDate: string): string {
	return isoDate.replaceAll('-', '.');
}

/** field note 標題：川秀60菌 · gen1 */
export function formatBatchCultureHeadline(batch: {
	cultureName: string;
	cultureSource: string;
	cultureGeneration?: number;
}): string {
	const name = batch.cultureName.trim();
	if (batch.cultureSource === 'mother' && batch.cultureGeneration != null) {
		return `${name} · gen${batch.cultureGeneration}`;
	}
	if (batch.cultureSource === 'new-powder') return `${name} · powder`;
	if (batch.cultureSource === 'commercial-yogurt') return `${name} · starter`;
	return name;
}

type Period = { start?: string; end?: string; minutes: number };

/** 有起訖就寫 `02:00–07:30 (5h30m)`，沒有就只寫 `11h`。 */
function formatPeriod(p: Period): string {
	const hours = formatHours(p.minutes / 60);
	return p.start && p.end ? `${p.start}–${p.end} (${hours})` : hours;
}

/** `02:00–07:30 (5h30m)；冷藏 07:30–23:00 (15h30m)` */
export function formatBatchTime(batch: { ferment: Period; chill?: Period; timeNote?: string }): string {
	return [formatPeriod(batch.ferment), batch.chill && `冷藏 ${formatPeriod(batch.chill)}`, batch.timeNote].filter(Boolean).join('；');
}

/** `42°C`；沒有量溫度的顯示說明文字。 */
export function formatIncubationTemp(batch: { incubationTempC?: number; incubationTempNote?: string }): string {
	if (batch.incubationTempC == null) return batch.incubationTempNote ?? '—';
	return `${batch.incubationTempC}°C${batch.incubationTempNote ? ` (${batch.incubationTempNote})` : ''}`;
}

/** 批次列表與內容頁共用的菌種顯示格式。 */
export function formatBatchCultureLabel(batch: {
	cultureSource: string;
	cultureName: string;
	cultureAmount?: string;
	cultureGeneration?: number;
}): string {
	const name = batch.cultureName.trim();
	const rawAmount = batch.cultureAmount?.replace(/\s+/g, '');
	const amount = rawAmount && rawAmount !== '未記' ? rawAmount : '';

	switch (batch.cultureSource) {
		case 'commercial-yogurt':
			return amount ? `市售優格 (${name} ${amount})` : `市售優格 (${name})`;
		case 'new-powder':
			return `菌粉 (${name})`;
		case 'mother': {
			const generation = batch.cultureGeneration ?? '未記';
			return amount
				? `傳代 (${name} 傳代*${generation} ${amount})`
				: `傳代 (${name} 傳代*${generation})`;
		}
		default:
			return amount ? `其他 (${name} ${amount})` : `其他 (${name})`;
	}
}

export function batchPageTitle(batch: BatchData): string {
	return formatBatchDate(batch.date);
}
