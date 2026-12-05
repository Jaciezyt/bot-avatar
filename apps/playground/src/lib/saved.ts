import { shallowRef } from 'vue';
import { AvatarStore, type SavedAvatar } from 'bot-avatar-maker';

/** Avatars saved in this browser (IndexedDB), shared by the demo page and the maker. */
export const saved = shallowRef<SavedAvatar[]>([]);
export const savedReady = shallowRef(false);

export async function refreshSaved() {
  try {
    saved.value = (await AvatarStore.list()) as SavedAvatar[];
  } catch {
    saved.value = [];
  }
  savedReady.value = true;
}

export async function removeSaved(id: string) {
  await AvatarStore.remove(id);
  await refreshSaved();
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export function ago(iso: string) {
  const m = Math.round((Date.now() - +new Date(iso)) / 60000);
  return m < 1 ? '刚刚' : m < 60 ? `${m} 分钟` : m < 1440 ? `${Math.round(m / 60)} 小时` : `${Math.round(m / 1440)} 天`;
}
