import type { Spec } from './audio-player-types.js';
import type { WarAudioPlayer } from './war-audio-player.js';

export const groups = new Map<string, Set<WarAudioPlayer>>();

export const peakCache = new Map<string, number[]>();

export const localBus = new Map<
  string,
  Set<(m: { type?: string; id?: string; at?: number }) => void>
>();

/** Gets kebab. */
export const getKebab = (n: string) => n.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Gets props. */
export function getProps(spec: string): Spec {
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
            attribute: getKebab(name),
            reflect,
          };
  }
  return out;
}
