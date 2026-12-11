import { AvatarStore, type SavedAvatar } from '@bot-avatar/maker';

// A backup file holds every saved avatar *with* its source pictures, so they stay editable
// (a pack .json only has the finished layers). Blobs become { $blob: dataURL, type, name? }.
// public/migrate.html writes the same format on the old domain: keep the two in sync.
export const BACKUP_FORMAT = 'bot-avatar-backup';

interface EncodedBlob {
  $blob: string;
  type: string;
  name?: string;
}

const toDataUrl = (b: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });

async function encode(v: unknown): Promise<unknown> {
  if (v instanceof Blob) return { $blob: await toDataUrl(v), type: v.type, ...(v instanceof File ? { name: v.name } : {}) };
  if (Array.isArray(v)) return Promise.all(v.map(encode));
  if (v && typeof v === 'object') return Object.fromEntries(await Promise.all(Object.entries(v).map(async ([k, x]) => [k, await encode(x)])));
  return v;
}

async function decode(v: unknown): Promise<unknown> {
  if (Array.isArray(v)) return Promise.all(v.map(decode));
  if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (typeof o.$blob === 'string') {
      const e = o as unknown as EncodedBlob;
      const blob = await (await fetch(e.$blob)).blob();
      return e.name ? new File([blob], e.name, { type: e.type || blob.type }) : new Blob([blob], { type: e.type || blob.type });
    }
    return Object.fromEntries(await Promise.all(Object.entries(o).map(async ([k, x]) => [k, await decode(x)])));
  }
  return v;
}

export async function makeBackup(records: SavedAvatar[]) {
  return { format: BACKUP_FORMAT, version: 1, exported: new Date().toISOString(), avatars: await Promise.all(records.map(encode)) };
}

export async function readBackup(data: { format?: unknown; avatars?: unknown }): Promise<SavedAvatar[]> {
  if (data?.format !== BACKUP_FORMAT || !Array.isArray(data.avatars)) throw new Error('not a bot-avatar backup');
  return (await Promise.all(data.avatars.map(decode))) as SavedAvatar[];
}

const isRecord = (r: unknown): r is SavedAvatar => {
  const o = r as SavedAvatar | null;
  return !!o && typeof o.id === 'string' && typeof o.name === 'string' && o.pack?.format === 'bot-avatar-pack';
};

/** Saves the records this browser doesn't have yet (same id = same avatar, kept as is). */
export async function addRecords(records: unknown[]) {
  const have = new Set((await AvatarStore.list()).map((r) => r.id));
  let added = 0;
  for (const r of records) {
    if (!isRecord(r) || have.has(r.id)) continue;
    await AvatarStore.put(r);
    have.add(r.id);
    added++;
  }
  return { added, skipped: records.length - added };
}

export async function downloadBackup(records: SavedAvatar[]) {
  const blob = new Blob([JSON.stringify(await makeBackup(records))], { type: 'application/json' });
  const d = new Date();
  const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(blob),
    download: `bot-avatar-backup-${day}.json`,
  });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
