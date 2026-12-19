
export const getColorMix = (token: string, share: number) =>
  `color-mix(in srgb, var(--war-color-${token}) ${share}%, var(--war-color-surface))`;

export const PALETTES: Record<string, string[]> = {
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

export const CURSIVE_SCRIPT =
  /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}]/u;

export const getString = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';
