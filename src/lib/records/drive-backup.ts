// 把備份規則 (backup.mjs)接上真的 Drive、原生 Google 授權與手機裡的資料。只在 App 有作用。
import { Capacitor, registerPlugin } from '@capacitor/core';
import { mergeFavorites } from '../favorites.mjs';
import { SETTINGS_KEY, loadSettings, parseSettings, saveSettings } from '../settings.mjs';
import { runBackup, runRestore } from './backup.mjs';
import { createDrive } from './drive.mjs';
import { base64ToBlob, blobToBase64 } from './photos';
import { recordStore, type StoredRecord } from './store';

/** android/app/src/main/java/com/wuwaiter/yogurtguide/GoogleDriveAuthPlugin.java (nativeBuild 7 起)。 */
interface GoogleDriveAuthPlugin {
	authorize(): Promise<{ accessToken: string }>;
	clearToken(options: { accessToken: string }): Promise<void>;
}
const auth = registerPlugin<GoogleDriveAuthPlugin>('GoogleDriveAuth');

const LAST_KEY = 'yogurtguide.lastBackup';
export interface LastBackup {
	at: string;
	account: string;
	records: number;
}

export const backupAvailable = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('GoogleDriveAuth');

export function lastBackup(): LastBackup | null {
	try {
		return JSON.parse(localStorage.getItem(LAST_KEY) ?? 'null');
	} catch {
		return null;
	}
}

/** 上次備份後改過幾筆；從沒備份過就是全部。 */
export async function changedSinceBackup(): Promise<number> {
	const last = lastBackup();
	return (await recordStore.all()).filter((r) => !last || String(r.updatedAt) > last.at).length;
}

function connectDrive() {
	let token: Promise<string> | null = null;
	return createDrive({
		getToken: () => (token ??= auth.authorize().then((r) => r.accessToken)),
		dropToken: async (accessToken) => {
			token = null;
			await auth.clearToken({ accessToken });
		},
	});
}

const local = {
	records: () => recordStore.all(),
	photoIds: () => recordStore.photoIds(),
	photo: async (id: string) => {
		const base64 = await recordStore.getPhoto(id);
		return base64 ? base64ToBlob(base64) : null;
	},
	savePhoto: async (id: string, blob: Blob) => recordStore.putPhoto(id, await blobToBase64(blob)),
	saveRecord: (r: StoredRecord) => recordStore.put(r),
	settings: () => loadSettings(),
	// 這支手機已經設定過就不動，只補剛重裝的情況；常用菌粉例外，補上備份裡多的。
	restoreSettings: (s: unknown) => {
		const backup = parseSettings(JSON.stringify(s));
		if (!localStorage.getItem(SETTINGS_KEY)) saveSettings(backup);
		else {
			const current = loadSettings();
			saveSettings({ ...current, favorites: mergeFavorites(current.favorites, backup.favorites) });
		}
	},
};

export async function backupNow(onProgress?: (text: string) => void) {
	const drive = connectDrive();
	const startedAt = new Date();
	const account = await drive.account();
	const result = await runBackup({ drive, local, now: startedAt, onProgress });
	const last: LastBackup = { at: startedAt.toISOString(), account, records: result.records };
	localStorage.setItem(LAST_KEY, JSON.stringify(last));
	return { ...result, account };
}

export async function restoreNow(onProgress?: (text: string) => void) {
	const drive = connectDrive();
	const account = await drive.account();
	const result = await runRestore({ drive, local, onProgress });
	// 剛還原的內容 Drive 上都有：把備份時間設成那份備份的時間，不要顯示成「還沒備份」。
	const last: LastBackup = { at: result.createdAt, account, records: result.total };
	localStorage.setItem(LAST_KEY, JSON.stringify(last));
	return { ...result, account };
}
