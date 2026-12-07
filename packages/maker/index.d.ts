// Types for bot-avatar-maker.
import type { AvatarPack } from 'bot-avatar';

export interface MakerOptions {
  /** Shown in the saved list and written to the pack. */
  name?: string;
  /** Override the detected skin color (RGB 0-255). */
  skin?: [number, number, number];
  /** Override the skin color tolerance (ΔE). */
  skinTolerance?: number;
  /** Also return every intermediate mask as a PNG data URL in `pack.debug`. */
  debug?: boolean;
  /** Called with a short (Chinese) progress message at every step. */
  onProgress?: (message: string) => void;
  /**
   * Optional picture ③: picture ① with the front hair recolored (prompt ③). Next to a side lock
   * it decides what belongs to the lock: what it recolored does (shadow-colored strokes, hair
   * picture ② kept), hair it left in its own color doesn't (even if picture ② removed it).
   * Ignored, with a note, when it doesn't line up with picture ① or doesn't have the front hair
   * recolored.
   */
  recolor?: MakerSource;
}

/** Picture sources: a File / Blob, an image URL, or an already loaded image element. */
export type MakerSource = Blob | string | HTMLImageElement | ImageBitmap;

export interface AvatarMakerApi {
  /**
   * Turn picture ① (front view) and picture ② (the same without the front hair) into a pack.
   * Throws a readable error when a picture can't be used. `pack.meta.notes` lists things
   * the user may want to know (eyes not found, leftover bangs…).
   */
  build(front: MakerSource, noFront: MakerSource, options?: MakerOptions): Promise<AvatarPack & { debug?: Record<string, string> }>;
  prompts: AvatarPrompts;
}

/** The prompts to give an image model, in the same chat. */
export interface AvatarPrompts {
  front: string;
  noFrontHair: string;
  /** Optional third step: recolor the front hair of picture ① (attached again). */
  recolor: string;
}

export interface SavedAvatar {
  id: string;
  name: string;
  created: string;
  pack: AvatarPack;
  /** The source pictures, kept so the avatar can be rebuilt with other settings. */
  sources?: { front: Blob; nofront: Blob; recolor?: Blob };
  /** The rig as fitted by the maker (before slider tweaks), the slider values and a hand-picked skin color. */
  base?: Record<string, unknown>;
  tweaks?: Record<string, number>;
  /**
   * Eye color picked by hand (RGB 0-255): one for both eyes, or one per eye [left, right] (as on
   * the picture; null = that eye's own color). null/absent = the detected pupil color.
   */
  eyeTint?: [number, number, number] | [[number, number, number] | null, [number, number, number] | null] | null;
  skin?: [number, number, number] | null;
}

export interface AvatarStoreApi {
  list(): Promise<SavedAvatar[]>;
  get(id: string): Promise<SavedAvatar | undefined>;
  put(record: SavedAvatar): Promise<void>;
  remove(id: string): Promise<void>;
}

export const prompts: AvatarPrompts;
export const AvatarMaker: AvatarMakerApi;
export const AvatarStore: AvatarStoreApi;
