/** The named colour sets; loaded when `palette` leaves its default. */
const getColorMix = (token: string, share: number) =>
  `color-mix(in srgb, var(--war-color-${token}) ${share}%, var(--war-color-surface))`;

const PALETTES: Record<string, string[]> = {
  categorical: [
    'primary',
    'success',
    'warning',
    'danger',
    'info',
    'secondary',
  ].map((t) => `var(--war-color-${t})`),
  sequential: [100, 82, 64, 48, 36].map((n) => getColorMix('primary', n)),
  sentiment: [
    'var(--war-color-danger)',
    'var(--war-color-warning)',
    getColorMix('on-surface', 55),
    'var(--war-color-info)',
    'var(--war-color-success)',
  ],
  monochrome: [100, 80, 62, 46].map((n) => getColorMix('on-surface', n)),
};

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
