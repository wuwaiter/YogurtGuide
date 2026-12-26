// Google Drive REST：只用 drive.file 權限，看得到的只有這個 App 自己建立的檔案。
// getToken / fetch 由外面傳進來 (App 用原生外掛拿 token，測試用假的)。
import { DRIVE_FOLDER } from './backup.mjs';

const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const FOLDER_TYPE = 'application/vnd.google-apps.folder';

const MESSAGES = {
	401: 'Google 登入失效，請再按一次。',
	403: 'Google Drive 拒絕存取 (權限被撤銷、Drive API 沒開，或空間滿了)。',
	404: '找不到 Drive 上的檔案。',
	429: 'Google Drive 忙線中，請晚點再試。',
};

/**
 * @param {{ getToken: () => Promise<string>, dropToken?: (token: string) => Promise<void>, fetch?: typeof fetch }} deps
 */
export function createDrive({ getToken, dropToken = async () => {}, fetch: request = (...args) => globalThis.fetch(...args) }) {
	let folder = null;

	async function call(url, init = {}, retry = true) {
		const token = await getToken();
		let res;
		try {
			res = await request(url, { ...init, headers: { ...init.headers, Authorization: `Bearer ${token}` } });
		} catch {
			throw new Error('連不上 Google Drive，請檢查網路。');
		}
		if (res.status === 401 && retry) {
			await dropToken(token); // 過期的 token 要先從手機快取清掉，不然會一直拿到同一個
			return call(url, init, false);
		}
		if (!res.ok) {
			const reason = await res
				.json()
				.then((body) => body?.error?.message)
				.catch(() => null);
			throw new Error(`${MESSAGES[res.status] ?? `Google Drive 回應 ${res.status}。`}${reason ? ` (${reason})` : ''}`);
		}
		return res;
	}

	async function search(q, fields) {
		const found = [];
		let pageToken = '';
		do {
			const params = new URLSearchParams({ q, fields: `nextPageToken,files(${fields})`, orderBy: 'createdTime', pageSize: '1000' });
			if (pageToken) params.set('pageToken', pageToken);
			const page = await (await call(`${API}/files?${params}`)).json();
			found.push(...(page.files ?? []));
			pageToken = page.nextPageToken ?? '';
		} while (pageToken);
		return found;
	}

	async function folderId({ create = false } = {}) {
		if (folder) return folder;
		const [hit] = await search(`name='${DRIVE_FOLDER}' and mimeType='${FOLDER_TYPE}' and trashed=false`, 'id');
		if (hit) return (folder = hit.id);
		if (!create) return null;
		const res = await call(`${API}/files?fields=id`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ name: DRIVE_FOLDER, mimeType: FOLDER_TYPE }),
		});
		return (folder = (await res.json()).id);
	}

	return {
		/** 目前登入的帳號，畫面要顯示備份到哪裡。 */
		async account() {
			return (await (await call(`${API}/about?fields=user(emailAddress)`)).json()).user?.emailAddress ?? '';
		},
		async list() {
			const id = await folderId();
			return id ? search(`'${id}' in parents and trashed=false`, 'id,name,modifiedTime') : [];
		},
		readText: async (id) => (await call(`${API}/files/${id}?alt=media`)).text(),
		readBlob: async (id) => (await call(`${API}/files/${id}?alt=media`)).blob(),
		/** 有 id 就更新那個檔，沒有就在資料夾裡新建。 */
		async write({ id, name, type, body }) {
			const boundary = `yg${Math.random().toString(36).slice(2)}${Date.now()}`;
			const meta = id ? { name } : { name, parents: [await folderId({ create: true })] };
			const payload = new Blob([
				`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n`,
				`--${boundary}\r\nContent-Type: ${type}\r\n\r\n`,
				body,
				`\r\n--${boundary}--`,
			]);
			const res = await call(`${UPLOAD}/files${id ? `/${id}` : ''}?uploadType=multipart&fields=id`, {
				method: id ? 'PATCH' : 'POST',
				headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
				body: payload,
			});
			return (await res.json()).id;
		},
		async trash(id) {
			await call(`${API}/files/${id}?fields=id`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ trashed: true }),
			});
		},
	};
}
