// Types for the <bot-avatar> element and avatar packs.
//   import 'bot-avatar'            → registers <bot-avatar> (browser only; a no-op in Node)
//   import 'bot-avatar/vue'        → <BotAvatar> for Vue 3
//   import 'bot-avatar/react'      → <BotAvatar> for React 18 / 19

/** A rig: head shape, bumps, side locks, eye range… (see the README, "调参"). */
export type AvatarRig = Record<string, unknown>;

/** One avatar in one JSON file, made by maker.html / avatar-maker.js. */
export interface AvatarPack {
  format: 'bot-avatar-pack';
  version: number;
  name?: string;
  created?: string;
  rig: AvatarRig;
  /** Image URLs (usually WebP data URLs). */
  layers: { face: string; back?: string; hair?: string; eyes?: string; flat?: string };
  meta?: {
    skin?: [number, number, number];
    dark?: [number, number, number];
    skinTolerance?: number;
    notes?: string[];
    [key: string]: unknown;
  };
}

export type AvatarTrack = 'hover' | 'page';

export interface BotAvatarElement extends HTMLElement {
  /** Rig id: a built-in one ('rin') or one registered with BotAvatar.define(). */
  rig: string | null;
  /** URL of a pack .json (fetched once, shared by every element using it). */
  pack: string | null;
  track: AvatarTrack | null;
  /** "yaw pitch" in degrees (set an array [yaw, pitch] or a string); null = follow the pointer. */
  pose: string | null;
  src: string | null;
  eyes: string | null;
  hair: string | null;
  back: string | null;
  fallback: string | null;
}

export interface BotAvatarStatic {
  /** Register (or live-update) a pack under an id: <bot-avatar rig="id">. */
  define(id: string, pack: AvatarPack): void;
  /** Forget a pack and free its GPU memory once no element shows it. */
  undefine(id: string): void;
  readonly rigs: Record<string, AvatarRig>;
}

declare global {
  interface Window {
    BotAvatar: BotAvatarStatic;
  }
  interface HTMLElementTagNameMap {
    'bot-avatar': BotAvatarElement;
  }
}
