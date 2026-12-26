// 紀錄的照片：選圖 → 縮小成 JPEG → 存進 SQLite。用網頁內建的選檔畫面，不需要相機權限或新外掛。
import { withPhotos } from './model.mjs';
import { recordStore } from './store';

type Rec = Record<string, any>;

const MAX_EDGE = 1600;
/** base64 長度上限：SQLite 一次讀一列最多約 2 MB，留一點空間。 */
const MAX_BASE64 = 1_500_000;
export const MAX_PHOTOS = 6;

export function base64ToBlob(base64: string) {
	const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
	return new Blob([bytes], { type: 'image/jpeg' });
}

export function blobToBase64(blob: Blob): Promise<string> {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
		reader.onerror = () => reject(new Error('照片讀不出來。'));
		reader.readAsDataURL(blob);
	});
}

/** 縮到長邊 1600px 的 JPEG (重新編碼時，拍攝地點等 EXIF 也會一起去掉)。 */
export async function shrinkPhoto(file: Blob): Promise<string> {
	const image = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
		throw new Error('這個檔案不是可以讀的照片。');
	});
	let edge = MAX_EDGE;
	for (const quality of [0.82, 0.7, 0.6, 0.5]) {
		const scale = Math.min(1, edge / Math.max(image.width, image.height));
		const canvas = document.createElement('canvas');
		canvas.width = Math.round(image.width * scale);
		canvas.height = Math.round(image.height * scale);
		canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
		const base64 = canvas.toDataURL('image/jpeg', quality).split(',')[1];
		if (base64.length <= MAX_BASE64) return base64;
		edge *= 0.8;
	}
	throw new Error('照片太大，縮小後還是存不下。');
}

const idsOf = (r: Rec): string[] => (r.photos ?? []).map((p: { id: string }) => p.id);

/** 單筆紀錄的照片區。getRecord/save 由頁面提供，存檔與錯誤顯示和其他欄位走同一條路。 */
export function mountPhotos(el: HTMLElement, getRecord: () => Rec, save: (r: Rec) => Promise<void>) {
	const render = async () => {
		const ids = idsOf(getRecord());
		el.innerHTML = `<h3 class="rec-photos__title">照片</h3><ul class="rec-photos__list"></ul>
			${ids.length < MAX_PHOTOS ? '<label class="rec-btn">＋ 加照片<input type="file" accept="image/*" multiple hidden/></label>' : `<p class="meta">最多 ${MAX_PHOTOS} 張。</p>`}
			<p class="rec-error" role="alert"></p>`;
		const list = el.querySelector('ul')!;
		for (const [i, id] of ids.entries()) {
			const base64 = await recordStore.getPhoto(id);
			const li = document.createElement('li');
			if (base64) {
				const img = document.createElement('img');
				img.src = `data:image/jpeg;base64,${base64}`;
				img.alt = `第 ${i + 1} 張照片`;
				li.append(img);
			} else li.append('這張照片不在手機裡，從 Drive 還原可以找回。');
			const remove = document.createElement('button');
			remove.type = 'button';
			remove.className = 'rec-btn';
			remove.textContent = '拿掉';
			remove.setAttribute('aria-label', `拿掉第 ${i + 1} 張照片`);
			remove.addEventListener('click', async () => {
				if (!confirm('拿掉這張照片？')) return;
				await save(withPhotos(getRecord(), idsOf(getRecord()).filter((x) => x !== id)));
				await recordStore.deletePhoto(id);
				await render();
			});
			li.append(remove);
			list.append(li);
		}
		el.querySelector('input')?.addEventListener('change', async (e) => {
			const files = [...((e.target as HTMLInputElement).files ?? [])].slice(0, MAX_PHOTOS - ids.length);
			try {
				for (const file of files) {
					const base64 = await shrinkPhoto(file);
					const id = `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
					await recordStore.putPhoto(id, base64);
					await save(withPhotos(getRecord(), [...idsOf(getRecord()), id]));
				}
				await render();
			} catch (err) {
				el.querySelector('.rec-error')!.textContent = err instanceof Error ? err.message : String(err);
			}
		});
	};
	return render();
}
