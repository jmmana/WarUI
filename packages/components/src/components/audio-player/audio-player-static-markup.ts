/** Colour and placeholder markup helpers that only the application calls. */
import { audioPlayerLabels } from './audio-player-model-part-2.js';

/** Which text colour role reads best on a surface of given luminance. */
export function getAudioPlayerContrastRole(luminance: number): 'light' | 'dark' {
  return luminance > 0.4 ? 'dark' : 'light';
}


/** Handles audio player luminance. */
export function getAudioPlayerLuminance(r: number, g: number, b: number): number {
  const f = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}


/** Static markup that reserves the player space before it upgrades. */
export function renderAudioPlayerToString(
  props: Record<string, string | number | boolean> = {},
): string {
  const attrs = Object.entries(props)
    .map(([k, v]) =>
      v === true ? k : `${k}="${String(v).replace(/"/g, '&quot;')}"`,
    )
    .join(' ');
  return `<war-audio-player ${attrs}><template shadowrootmode="open"><div class="root" part="base" role="region" aria-label="${audioPlayerLabels[String(props.locale)]?.player ?? audioPlayerLabels.en!.player}"><div class="skeleton"></div></div></template></war-audio-player>`;
}
