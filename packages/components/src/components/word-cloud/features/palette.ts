/** The named colour sets; loaded when `palette` leaves its default. */
import { PALETTES } from '../word-cloud-colors.js';

/** The colour of a word in a named palette; `t` is its weight from 0 to 1. */
export function getPaletteColor(
  name: string,
  index: number,
  t: number,
): string | undefined {
  const colours = PALETTES[name];
  if (!colours) return undefined;
  if (name === 'sequential')
    return colours[
      Math.min(colours.length - 1, Math.floor((1 - t) * colours.length))
    ]!;
  return colours[index % colours.length]!;
}
