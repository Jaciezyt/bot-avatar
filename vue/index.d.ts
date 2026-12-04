import type { DefineComponent, Plugin, Ref } from 'vue';
import type { AvatarPack, AvatarTrack, BotAvatarElement } from '../index';

export type { AvatarPack, AvatarTrack, BotAvatarElement } from '../index';

export interface BotAvatarProps {
  /** An avatar pack object (from maker.html) or the URL of its .json. */
  pack?: AvatarPack | string;
  /** A rig registered with defineAvatar(), when not using `pack`. */
  rig?: string;
  /** 'hover' (default): follow the pointer inside the closest [data-bot-zone]; 'page': everywhere. */
  track?: AvatarTrack;
  /** Freeze the gaze: [yaw, pitch] in degrees or "yaw pitch". */
  pose?: [number, number] | string;
  src?: string;
  eyes?: string;
  hair?: string;
  back?: string;
  fallback?: string;
}

export declare const BotAvatar: DefineComponent<
  BotAvatarProps,
  { el: Ref<BotAvatarElement | null> },
  {},
  {},
  {},
  {},
  {},
  { load: (e: Event) => void }
>;

/** Register a pack globally (client only): <BotAvatar rig="id">. */
export declare function defineAvatar(id: string, pack: AvatarPack): void;

/** app.use(BotAvatarPlugin) → <BotAvatar> in every template. */
export declare const BotAvatarPlugin: Plugin;

export default BotAvatar;
