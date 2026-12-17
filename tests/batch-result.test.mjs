// 批次 Markdown 要和規則一致：凝乳或酸度 5 分以下 (滿分 10)一定是 NG；每筆都有 result 與質地類型。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { FAILED_SET_MAX, TEXTURE_TYPES, parseScore10 } from '../src/lib/batch-insights.mjs';

const dir = new URL('../src/content/batches/', import.meta.url);
const field = (text, name) => text.match(new RegExp(String.raw`^${name}:\s*"?([^"\r\n]*)"?`, 'm'))?.[1] ?? null;

test(`凝乳或酸度 ${FAILED_SET_MAX} 分以下的批次都寫 result: "NG"；每筆都有質地類型`, () => {
	const wrong = [];
	for (const name of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
		const text = readFileSync(new URL(name, dir), 'utf8');
		const set = parseScore10(field(text, 'resultSet'));
		const acidity = parseScore10(field(text, 'resultAcidity'));
		const result = field(text, 'result');
		assert.ok(result === 'OK' || result === 'NG', `${name} 沒有 result (OK 或 NG)`);
		assert.ok(Object.hasOwn(TEXTURE_TYPES, field(text, 'textureType') ?? ''), `${name} 的 textureType 要是 set、stirred 或 drink`);
		const low = [set != null && set <= FAILED_SET_MAX && `凝乳 ${set}`, acidity != null && acidity <= FAILED_SET_MAX && `酸度 ${acidity}`].filter(Boolean);
		if (low.length && result !== 'NG') wrong.push(`${name} (${low.join('、')})`);
	}
	assert.deepEqual(wrong, [], `這些批次有 ${FAILED_SET_MAX} 分以下的分數，result 要改成 "NG"`);
});
