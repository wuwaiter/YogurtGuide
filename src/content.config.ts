import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const cultures = defineCollection({
	loader: glob({ base: './src/content/cultures', pattern: '**/*.md' }),
	schema: z.object({
		title: z.string(),
		titleEn: z.string(),
		summary: z.string(),
		species: z.string().optional(),
		classificationNote: z.string().optional(),
		temperatureClass: z.enum(['thermophilic', 'mesophilic']),
		form: z.string().optional(),
		source: z.string().optional(),
		tempRangeC: z.string().optional(),
		timeRangeH: z.string().optional(),
		flavorProfile: z.string().optional(),
		textureProfile: z.string().optional(),
		reuseHint: z.string().optional(),
		sortOrder: z.number().default(100),
		draft: z.boolean().default(false),
	}),
});

const methods = defineCollection({
	loader: glob({ base: './src/content/methods', pattern: '**/*.md' }),
	schema: z.object({
		title: z.string(),
		titleEn: z.string(),
		summary: z.string(),
		equipment: z.array(z.string()).default([]),
		suitableCultures: z.array(reference('cultures')).default([]),
		draft: z.boolean().default(false),
	}),
});

const ingredientSchema = z.object({
	type: z.enum(['fresh-milk', 'milk-powder', 'water', 'other']),
	brand: z.string().optional(),
	amount: z.string(),
	note: z.string().optional(),
});

/** 一段時間：開始與結束的時鐘時間 (HH:MM，可省略)與總分鐘數。 */
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const periodSchema = z.object({ start: clock.optional(), end: clock.optional(), minutes: z.number().int().positive() }).strict();
const score = z.number().int().min(0).max(10);

const batches = defineCollection({
	// id＝檔名 (b_Yogurt_日期)，保留大小寫；預設會轉小寫，和 public/batches/ 的照片資料夾對不上。
	loader: glob({ base: './src/content/batches', pattern: '**/*.md', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
	schema: z
		.object({
			title: z.string(),
			titleEn: z.string().optional(),
			date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
			ambientTempC: z.number().optional(),
			peakHeatC: z.string().optional(),
			inoculationTempC: z.string().optional(),
			/** 保溫溫度；沒有量的寫在 incubationTempNote (例如「微波爐保溫」)，兩個至少要有一個。 */
			incubationTempC: z.number().optional(),
			incubationTempNote: z.string().optional(),
			/** 發酵、冷藏各一段；例如 {"start":"02:00","end":"07:30","minutes":330}。特別情況寫 timeNote。 */
			ferment: periodSchema,
			chill: periodSchema.optional(),
			timeNote: z.string().optional(),
			equipment: z
				.object({
					device: z.string().optional(),
					vessel: z.string().optional(),
					note: z.string().optional(),
				})
				.default({}),
			ingredients: z.array(ingredientSchema).default([]),
			cultureSource: z.enum(['mother', 'new-powder', 'commercial-yogurt', 'other']),
			cultureName: z.string(),
			cultureOrigin: z.string(),
			cultureAmount: z.string().optional(),
			cultureGeneration: z.number().int().nonnegative().optional(),
			culture: reference('cultures').optional(),
			method: reference('methods').optional(),
			/** 凝乳、酸度評分：0–10 的整數，越高越好 (酸度 2026-12-04 起；舊的「越高越酸」已換算)。 */
			setScore: score.optional(),
			acidityScore: score.optional(),
			/** 只有早期沒打分數的批次用文字描述。凝乳的分數或描述至少要有一個。 */
			resultSet: z.string().optional(),
			resultAcidity: z.string().optional(),
			/** 成功 (OK)或失敗 (NG)。凝乳或酸度 5 分以下一定是 NG (測試會檢查)。NG 不列入平均與最佳。 */
			result: z.enum(['OK', 'NG']),
			/** 質地類型：凝固型 (set)、攪拌型 (stirred)、飲用型 (drink)。 */
			textureType: z.enum(['set', 'stirred', 'drink']),
			/** 質地的文字描述 (選填)。 */
			resultTexture: z.string().optional(),
			resultWhey: z.string().optional(),
			resultFlavor: z.string().optional(),
			resultOverall: z.string().optional(),
			photoAlbumUrl: z.string().url().optional(),
			photos: z.array(z.string()).default([]),
			/** 從 App「發布到網站」來的批次：App 紀錄的 id，batch:pull 靠它認出已經收過的。 */
			appRecordId: z.string().optional(),
			draft: z.boolean().default(false),
		})
		// 欄位名打錯或用了舊欄位 (incubationTimeH…)要報錯，不能安靜地漏掉
		.strict()
		.refine((d) => d.incubationTempC !== undefined || d.incubationTempNote, { message: 'incubationTempC 與 incubationTempNote 至少要寫一個' })
		.refine((d) => d.setScore !== undefined || d.resultSet, { message: '要寫 setScore (0–10)' }),
});

const additives = defineCollection({
	loader: glob({ base: './src/content/additives', pattern: '**/*.md' }),
	schema: z.object({
		title: z.string(),
		titleEn: z.string(),
		summary: z.string(),
		sortOrder: z.number().default(100),
		draft: z.boolean().default(false),
	}),
});

const foods = defineCollection({
	loader: glob({ base: './src/content/foods', pattern: '**/*.md' }),
	schema: z.object({
		title: z.string(),
		titleEn: z.string(),
		summary: z.string(),
		sortOrder: z.number().default(100),
		draft: z.boolean().default(false),
	}),
});

const glossary = defineCollection({
	loader: glob({ base: './src/content/glossary', pattern: '**/*.md' }),
	schema: z.object({
		termZh: z.string(),
		termEn: z.string(),
		category: z.enum(['process', 'microbiology', 'quality', 'equipment', 'general']),
		draft: z.boolean().default(false),
	}),
});

// 包裝圖：packImage 是第一張，packImages 是後面幾張 (翻頁顯示)。菌粉與市售優格共用。
const packImageFields = {
	packImage: z.string().optional(),
	packCaption: z.string().optional(),
	packImages: z
		.array(
			z.object({
				src: z.string(),
				caption: z.string().optional(),
			}),
		)
		.default([]),
};

const marketYogurts = defineCollection({
	loader: glob({ base: './src/content/market-yogurts', pattern: '**/*.md' }),
	schema: z.object({
		brand: z.string(),
		productName: z.string(),
		// 參考售價 (NT$)、那個價格買到的總公克數、查到的年月。「今晚做一杯」的成本比較用；三個一起寫或都不寫 (測試會檢查)。
		priceAmount: z.number().positive().optional(),
		priceGrams: z.number().positive().optional(),
		priceAsOf: z.string().regex(/^\d{4}-\d{2}$/).optional(),
		recommendationStars: z.number().int().min(0).max(3).default(0),
		// 營養標示 (每 100 g 或每 100 ml，見 nutritionBasis)。二、三星依蛋白質、脂肪、碳水或糖判斷。
		energyKcalPer100: z.number().nonnegative().optional(),
		proteinPer100: z.number().nonnegative().optional(),
		fatPer100: z.number().nonnegative().optional(),
		carbPer100: z.number().nonnegative().optional(),
		sugarPer100: z.number().nonnegative().optional(),
		nutritionBasis: z.enum(['100g', '100ml']).optional(),
		milkBase: z.enum(['fresh', 'powder', 'mixed', 'other']),
		milkBaseNote: z.string(),
		addedSugar: z.boolean().default(false),
		additives: z.string(),
		cultures: z.string(),
		ingredientsLabel: z.string(),
		note: z.string().optional(),
		...packImageFields,
		sortOrder: z.number().default(100),
		draft: z.boolean().default(false),
	}),
});

const starterPowders = defineCollection({
	loader: glob({ base: './src/content/powders', pattern: '**/*.md' }),
	schema: z.object({
		brand: z.string(),
		brandSlug: z.string(),
		productName: z.string(),
		channels: z.array(z.enum(['shopee', 'taobao'])).default([]),
		packSize: z.string().optional(),
		contents: z.string().optional(),
		temperature: z.string().optional(),
		fermentTime: z.string().optional(),
		strains: z
			.array(
				z.object({
					name: z.string(),
					code: z.string().optional(),
				}),
			)
			.default([]),
		strainGap: z.string().optional(),
		priceAmount: z.string().default(''),
		priceCurrency: z.enum(['TWD', 'CNY']).optional(),
		priceUnit: z.string().default(''),
		priceOrigin: z.enum(['shopee', 'taobao', 'official', 'other']).optional(),
		priceAsOf: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
		priceNote: z.string().optional(),
		reviewTier: z.enum(['web', 'video', 'xhs', 'buyer', 'official', 'none']),
		review: z.string(),
		...packImageFields,
		sortOrder: z.number().default(100),
		draft: z.boolean().default(false),
	}),
});

const overnightOats = defineCollection({
	loader: glob({ base: './src/content/overnight-oats', pattern: '**/*.md' }),
	schema: z.object({
		title: z.string(),
		texture: z.string().optional(),
		ingredients: z
			.array(
				z
					.object({
						name: z.string(),
						// 份量不明時三個都不寫；寫了 amount 就要有 unit。amountMax 表示範圍上限。
						amount: z.number().positive().optional(),
						amountMax: z.number().positive().optional(),
						unit: z.enum(['g', 'ml', '顆', '湯匙']).optional(),
						foodRef: reference('foods').optional(),
						additiveRef: reference('additives').optional(),
						note: z.string().optional(),
					})
					.refine((item) => (item.amount === undefined) === (item.unit === undefined), {
						message: '份量要同時寫 amount 與 unit，或兩個都不寫',
					})
					.refine((item) => item.amountMax === undefined || (item.amount !== undefined && item.amountMax > item.amount), {
						message: 'amountMax 要搭配 amount，且大於 amount',
					}),
			)
			.min(2),
		steps: z.array(z.string()).min(1),
		sortOrder: z.number().default(100),
		draft: z.boolean().default(false),
	}),
});

export const collections = {
	cultures,
	methods,
	batches,
	additives,
	foods,
	glossary,
	marketYogurts,
	starterPowders,
	overnightOats,
};
