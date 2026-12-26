// 站主的「發布到網站」按鈕：標記這筆，然後馬上備份到 Drive。網站那邊用 npm run batch:pull 收。
import { applyEdit } from './model.mjs';
import { backupNow } from './drive-backup';
import { publishProblems } from './publish.mjs';

type Rec = Record<string, any>;

export function mountPublish(el: HTMLElement, getRecord: () => Rec, save: (r: Rec) => Promise<void>, message = '') {
	const r = getRecord();
	const problems = publishProblems(r);
	el.innerHTML = `<h3 class="rec-photos__title">發布到網站</h3>
		<p class="meta"></p>
		<button type="button" class="rec-btn ${r.publish ? '' : 'rec-btn--primary'}">${r.publish ? '取消發布' : '發布到網站'}</button>
		<p role="status"></p>`;
	const button = el.querySelector('button')!;
	const status = el.querySelector('[role=status]')!;
	el.querySelector('.meta')!.textContent = r.publish
		? '已標記。在電腦執行 npm run batch:pull 收進網站；收過以後再改，要直接改網站的檔案。'
		: problems.length
			? `還缺：${problems.join('、')}。補好按「儲存」就能發布。`
			: '會標記這筆並備份到你的 Google Drive。';
	button.disabled = !r.publish && problems.length > 0;
	status.textContent = message;
	button.addEventListener('click', async () => {
		button.disabled = true;
		status.textContent = '備份中…';
		try {
			await save(applyEdit(getRecord(), { publish: !r.publish }));
		} catch {
			button.disabled = false;
			status.textContent = '沒有存到，請再試一次。';
			return;
		}
		let done = '已備份到 Google Drive。';
		try {
			await backupNow((text) => (status.textContent = `${text}…`));
		} catch (err) {
			done = `標記存好了，但備份沒有完成：${err instanceof Error ? err.message : String(err)} 可以到設定頁再備份一次。`;
		}
		mountPublish(el, getRecord, save, done);
	});
}
