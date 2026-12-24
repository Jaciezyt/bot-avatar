import type { AvatarPack } from '@bot-avatar/core';
import { GALLERY_ORIGIN, fetchPack } from '../../lib/gallery';
import { rinProps } from '../../lib/rin';

/** One card of the hero's wall. Community avatars are loaded live from the gallery, never copied here. */
export interface CastMember {
  id: string;
  name: string;
  author?: string;
  thumb: string;
  page?: string;
}

/** `[gallery id, name, author]`: only avatars their makers published as original characters. */
const ORIGINALS = [
  ['X3B7UGKdUHY', 'Luna', 'sarpavci'],
  ['uj8JpmIZRQs', 'Frost', 'sarpavci'],
  ['0DRZ3d-BSfs', 'Kitsune', 'sarpavci'],
  ['F18O6oi5E-c', 'Sprout', 'sarpavci'],
  ['67iqCYvfoQk', 'Orbit', 'sarpavci'],
] as const;

export const RIN_ID = 'rin';
/** In the order they are shown. */
export const CAST: CastMember[] = [
  { id: RIN_ID, name: 'Rin', thumb: rinProps.fallback },
  ...ORIGINALS.map(([id, name, author]) => ({
    id, name, author, thumb: `${GALLERY_ORIGIN}/api/avatars/${id}/thumb`, page: `${GALLERY_ORIGIN}/a/${id}`,
  })),
];

const packs = new Map<string, Promise<AvatarPack | null>>();
/** The member's pack, or null when it can't be loaded (its picture stays up instead). */
export function loadPack(id: string): Promise<AvatarPack | null> {
  let p = packs.get(id);
  if (!p) {
    // The gallery only lets bot-avatar.com read packs, so the dev server passes them on (vite.config.ts).
    const base = import.meta.env.DEV ? `${location.origin}/gallery-dev` : GALLERY_ORIGIN;
    p = fetchPack(new URL(`${base}/api/avatars/${id}/pack`)).then((r) => (r.ok ? r.pack : null));
    packs.set(id, p);
  }
  return p;
}
