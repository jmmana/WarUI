import type { WarAudioPlayer } from './war-audio-player.js';

export const groups = new Map<string, Set<WarAudioPlayer>>();
export const peakCache = new Map<string, number[]>();
export const localBus = new Map<
  string,
  Set<(m: { type?: string; id?: string; at?: number }) => void>
>();
export const audioPlayerShared: {
  syncSeq: number;
  shared: { ctx: AudioContext; users: number } | undefined;
} = { syncSeq: 0, shared: undefined };

type Spec = Record<
  string,
  { type?: unknown; attribute?: string | false; reflect?: boolean }
>;
const kebab = (n: string) => n.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
export function props(spec: string): Spec {
  const out: Spec = {};
  for (const item of spec.split(/\s+/).filter(Boolean)) {
    const [name = '', kind = 'S'] = item.split(':');
    const reflect = kind.endsWith('!');
    const k = kind.replace('!', '');
    out[name] =
      k === 'O'
        ? { attribute: false }
        : {
            type: k === 'N' ? Number : k === 'B' ? Boolean : String,
            attribute: kebab(name),
            reflect,
          };
  }
  return out;
}

/** The media events the player listens to. */
export const AUDIO_EVENTS = [
  'play',
  'playing',
  'pause',
  'ended',
  'timeupdate',
  'durationchange',
  'loadedmetadata',
  'waiting',
  'canplay',
  'progress',
  'volumechange',
  'ratechange',
  'error',
  'seeking',
  'seeked',
];
