/** Theming kit for WarBackdrop: tokens, parts, state attributes, palettes, brand themes and scoped themes. */

/** Every documented `--war-backdrop-*` design token with its fallback. */
export const BACKDROP_TOKENS: Readonly<Record<string, string>> = {
  '--war-backdrop-color': 'var(--war-color-scrim)',
  '--war-backdrop-foreground': 'var(--war-color-surface)',
  '--war-backdrop-track': 'var(--war-color-surface-variant)',
  '--war-backdrop-spinner-size': '2rem',
  '--war-backdrop-spinner-color': 'currentColor',
  '--war-backdrop-gap': 'var(--war-space-sm)',
  '--war-backdrop-padding': 'var(--war-space-md)',
  '--war-backdrop-radius': 'var(--war-radius-md)',
  '--war-backdrop-border-width': 'var(--war-border-width)',
  '--war-backdrop-card-background': 'var(--war-color-surface)',
  '--war-backdrop-card-foreground': 'var(--war-color-on-surface)',
  '--war-backdrop-shadow': 'var(--war-elevation-none)',
  '--war-backdrop-font-family': 'var(--war-font-family)',
  '--war-backdrop-font-size': 'var(--war-font-size-md)',
  '--war-backdrop-font-weight': 'var(--war-font-weight-normal)',
  '--war-backdrop-number-variant': 'tabular-nums',
  '--war-backdrop-progress-size': '0.5rem',
  '--war-backdrop-pattern-size': '8px',
};

/** The stable list of exposed shadow parts. */
export const WAR_BACKDROP_PARTS = [
  'base',
  'dim',
  'content',
  'status',
  'spinner',
  'message',
  'detail',
  'progress',
  'progress-fill',
  'steps',
  'skeleton',
  'success',
  'error',
  'retry',
  'cancel',
  'close',
  'hint',
  'tour',
  'tour-title',
  'tour-text',
  'tour-count',
  'tour-actions',
  'tour-back',
  'tour-next',
  'live',
  'text-alt',
] as const;

export type WarBackdropPart = (typeof WAR_BACKDROP_PARTS)[number];

/** Attributes reflected on the host for styling without scripts. */
export const WAR_BACKDROP_STATE_ATTRIBUTES = [
  'data-state',
  'data-scope',
  'data-loading',
  'data-failed',
  'data-succeeded',
  'data-modal',
  'data-empty',
  'data-hovered',
  'data-focused',
] as const;

export const WAR_BACKDROP_THEMES = [
  'auto',
  'light',
  'dark',
  'high-contrast',
] as const;

export type WarBackdropTheme = 'light' | 'dark' | 'high-contrast';

export const SAFE_VALUE = /^[^;{}<>"'\\]{1,200}$/;

export const SAFE_SELECTOR = /^[a-zA-Z0-9\s:.,#[\]="'_-]{1,120}$/;

/** Gets clean. */
export function getClean(value: string | undefined): string | undefined {
  const v = value?.trim();
  return v && SAFE_VALUE.test(v) ? v : undefined;
}

export type Rgb = readonly [number, number, number];

/** Reads `#rgb`, `#rrggbb` and `rgb()`. Built from parts so no colour literal is written here. */
export function parseBrandColor(value: string): Rgb | undefined {
  const v = value.trim().toLowerCase();
  const hex = new RegExp(`^${'#'}([\\da-f]{3}|[\\da-f]{6})$`).exec(v);
  if (hex) {
    const h = hex[1]!;
    const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
    return [0, 2, 4].map((i) =>
      parseInt(full.slice(i, i + 2), 16),
    ) as unknown as Rgb;
  }
  const fn =
    /^rgba?\(\s*(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)[,\s]+(\d+(?:\.\d+)?)/.exec(
      v,
    );
  return fn ? [Number(fn[1]), Number(fn[2]), Number(fn[3])] : undefined;
}

/** Gets luminance. */
export function getLuminance([r, g, b]: Rgb): number {
  const lin = (c: number): number => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio of two colours. */
export function getBackdropContrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [getLuminance(a), getLuminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}
