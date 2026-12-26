import { existsSync, readdirSync, readFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const tableNames = ['batches', 'batch_ingredients', 'batch_photos'];

export const tableSchemas = {
	batches: `
CREATE TABLE batches (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  title_en TEXT,
  date TEXT NOT NULL,
  ambient_temp_c REAL,
  peak_heat_c TEXT,
  inoculation_temp_c TEXT,
  incubation_temp_c REAL,
  incubation_temp_note TEXT,
  ferment_start TEXT,
  ferment_end TEXT,
  ferment_minutes INTEGER NOT NULL,
  chill_start TEXT,
  chill_end TEXT,
  chill_minutes INTEGER,
  time_note TEXT,
  equipment_device TEXT,
  equipment_vessel TEXT,
  equipment_note TEXT,
  culture_source TEXT NOT NULL,
  culture_name TEXT NOT NULL,
  culture_origin TEXT NOT NULL,
  culture_amount TEXT,
  culture_generation INTEGER,
  culture_id TEXT,
  method_id TEXT,
  set_score INTEGER,
  acidity_score INTEGER,
  result_set TEXT,
  result TEXT,
  texture_type TEXT,
  result_texture TEXT,
  result_acidity TEXT,
  result_whey TEXT,
  result_flavor TEXT,
  result_overall TEXT,
  photo_album_url TEXT,
  app_record_id TEXT,
  draft INTEGER NOT NULL DEFAULT 0
);`,
	batch_ingredients: `
CREATE TABLE batch_ingredients (
  id INTEGER PRIMARY KEY,
  batch_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  type TEXT NOT NULL,
  brand TEXT,
  amount TEXT NOT NULL,
  note TEXT
);`,
	batch_photos: `
CREATE TABLE batch_photos (
  id INTEGER PRIMARY KEY,
  batch_id TEXT NOT NULL,
  position INTEGER NOT NULL,
  path TEXT NOT NULL
);`,
};

function parseJsonish(text, id, key) {
	try {
		return JSON.parse(text);
	} catch {
		const quotedKeys = text.replace(/([{,]\s*)([A-Za-z0-9_]+)\s*:/g, '$1"$2":');
		try {
			return JSON.parse(quotedKeys);
		} catch (error) {
			throw new Error(`${id} 的 ${key} 不是 JSON：${text}`, { cause: error });
		}
	}
}

export function parseBatchMarkdown(text, id) {
	const match = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!match) throw new Error(`沒有 frontmatter：${id}`);
	const lines = match[1].split(/\r?\n/);
	const data = {};
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		if (!line.trim()) continue;
		const kv = line.match(/^([A-Za-z0-9]+):\s*(.*)$/);
		if (!kv) throw new Error(`${id} 無法解析：${line}`);
		const key = kv[1];
		const raw = kv[2];
		if (raw === '') {
			const items = [];
			while (lines[i + 1]?.match(/^\s+-\s+/)) {
				i += 1;
				items.push(parseJsonish(lines[i].replace(/^\s+-\s+/, ''), id, key));
			}
			data[key] = items;
		} else if (raw.startsWith('{') || raw.startsWith('[')) {
			data[key] = parseJsonish(raw, id, key);
		} else if (raw === 'true' || raw === 'false') {
			data[key] = raw === 'true';
		} else if (/^-?\d+(\.\d+)?$/.test(raw)) {
			data[key] = Number(raw);
		} else if (raw.startsWith('"')) {
			data[key] = JSON.parse(raw);
		} else {
			data[key] = raw;
		}
	}
	return data;
}

function textOrNull(value) {
	if (value == null || value === '') return null;
	return String(value);
}

function insertRow(db, table, row) {
	const columns = Object.keys(row);
	db.prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`).run(...Object.values(row));
}

export function readBatchFiles(batchesDir) {
	return readdirSync(batchesDir)
		.filter((name) => name.endsWith('.md'))
		.sort()
		.map((name) => {
			const id = name.replace(/\.md$/, '');
			const data = parseBatchMarkdown(readFileSync(join(batchesDir, name), 'utf8'), id);
			return { id, data };
		});
}

export function importBatches(databases, batches) {
	const batchDb = databases.batches;
	const ingredientDb = databases.batch_ingredients;
	const photoDb = databases.batch_photos;
	batchDb.exec('BEGIN');
	ingredientDb.exec('BEGIN');
	photoDb.exec('BEGIN');
	const insertIngredient = ingredientDb.prepare(`
		INSERT INTO batch_ingredients (batch_id, position, type, brand, amount, note)
		VALUES (?, ?, ?, ?, ?, ?)
	`);
	const insertPhoto = photoDb.prepare(`
		INSERT INTO batch_photos (batch_id, position, path) VALUES (?, ?, ?)
	`);
	try {
		for (const { id, data } of batches) {
			const equipment = data.equipment ?? {};
			insertRow(batchDb, 'batches', {
				id,
				title: data.title,
				title_en: textOrNull(data.titleEn),
				date: data.date,
				ambient_temp_c: data.ambientTempC ?? null,
				peak_heat_c: textOrNull(data.peakHeatC),
				inoculation_temp_c: textOrNull(data.inoculationTempC),
				incubation_temp_c: data.incubationTempC ?? null,
				incubation_temp_note: textOrNull(data.incubationTempNote),
				ferment_start: textOrNull(data.ferment.start),
				ferment_end: textOrNull(data.ferment.end),
				ferment_minutes: data.ferment.minutes,
				chill_start: textOrNull(data.chill?.start),
				chill_end: textOrNull(data.chill?.end),
				chill_minutes: data.chill?.minutes ?? null,
				time_note: textOrNull(data.timeNote),
				equipment_device: textOrNull(equipment.device),
				equipment_vessel: textOrNull(equipment.vessel),
				equipment_note: textOrNull(equipment.note),
				culture_source: data.cultureSource,
				culture_name: data.cultureName,
				culture_origin: data.cultureOrigin,
				culture_amount: textOrNull(data.cultureAmount),
				culture_generation: data.cultureGeneration ?? null,
				culture_id: textOrNull(data.culture),
				method_id: textOrNull(data.method),
				set_score: data.setScore ?? null,
				acidity_score: data.acidityScore ?? null,
				result_set: textOrNull(data.resultSet),
				result: textOrNull(data.result),
				texture_type: textOrNull(data.textureType),
				result_texture: textOrNull(data.resultTexture),
				result_acidity: textOrNull(data.resultAcidity),
				result_whey: textOrNull(data.resultWhey),
				result_flavor: textOrNull(data.resultFlavor),
				result_overall: textOrNull(data.resultOverall),
				photo_album_url: textOrNull(data.photoAlbumUrl),
				app_record_id: textOrNull(data.appRecordId),
				draft: data.draft ? 1 : 0,
			});
			for (const [position, item] of (data.ingredients ?? []).entries()) {
				insertIngredient.run(id, position, item.type, textOrNull(item.brand), item.amount, textOrNull(item.note));
			}
			for (const [position, path] of (data.photos ?? []).entries()) {
				insertPhoto.run(id, position, path);
			}
		}
		for (const db of [batchDb, ingredientDb, photoDb]) db.exec('COMMIT');
	} catch (error) {
		for (const db of [batchDb, ingredientDb, photoDb]) db.exec('ROLLBACK');
		throw error;
	}
}

export function openTableDatabase(filePath, tableName) {
	const sql = tableSchemas[tableName];
	if (!sql) throw new Error(`沒有這個表：${tableName}`);
	if (filePath !== ':memory:') mkdirSync(dirname(filePath), { recursive: true });
	const db = new DatabaseSync(filePath);
	db.exec(sql);
	return db;
}

export function tableFilePath(dataDir, tableName) {
	return join(dataDir, `${tableName}.sqlite`);
}

function run() {
	const batchesDir = join(projectRoot, 'src', 'content', 'batches');
	const dataDir = join(projectRoot, 'data');
	const combinedPath = join(dataDir, 'yogurtguide.sqlite');
	if (existsSync(combinedPath)) unlinkSync(combinedPath);
	for (const tableName of tableNames) {
		const filePath = tableFilePath(dataDir, tableName);
		if (existsSync(filePath)) unlinkSync(filePath);
	}
	const databases = Object.fromEntries(
		tableNames.map((tableName) => [tableName, openTableDatabase(tableFilePath(dataDir, tableName), tableName)]),
	);
	const batches = readBatchFiles(batchesDir);
	importBatches(databases, batches);
	const count = databases.batches.prepare('SELECT COUNT(*) AS n FROM batches').get().n;
	for (const tableName of tableNames) {
		console.log(`${tableName}：${tableFilePath(dataDir, tableName)}`);
		databases[tableName].close();
	}
	console.log(`已寫入 ${count} 筆批次`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	run();
}
