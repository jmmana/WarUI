import { isDevelopment } from '../listbox/dev.js';
import { GridConfigError } from './create-grid.js';

/** Base tokens are set by authors. Derived tokens are computed from them by the grid stylesheet. */
export const gridTokenClassification = Object.freeze({
  base: Object.freeze([
    '--war-color-accent',
    '--war-color-surface',
    '--war-grid-header-bg',
    '--war-grid-border-color',
  ]),
  derived: Object.freeze({
    '--war-grid-accent':
      'var(--war-color-accent), else var(--war-color-primary)',
    '--war-grid-selection-bg': '15% of the accent mixed into the surface',
    '--war-grid-hover-bg': '8% of the accent mixed into the surface',
    '--war-grid-focus-ring': 'the derived accent',
  }),
});

/**
 * Stylesheet with the derived tokens. Base tokens are never redefined here, so
 * an override at any outer scope still reaches the grid. Browsers without
 * color-mix keep the solid fallback colors.
 */
export function gridAccentCss(selector = '[data-war-grid]'): string {
  const s = selector;
  return (
    `${s}{--war-grid-accent:var(--war-color-accent,var(--war-color-primary,#1d4ed8));` +
    `--war-grid-selection-bg:#dbeafe;--war-grid-hover-bg:#eff6ff;` +
    `--war-grid-focus-ring:var(--war-grid-accent)}` +
    `@supports (background:color-mix(in srgb,red,blue)){${s}{` +
    `--war-grid-selection-bg:color-mix(in srgb,var(--war-grid-accent) 15%,var(--war-color-surface,#fff));` +
    `--war-grid-hover-bg:color-mix(in srgb,var(--war-grid-accent) 8%,var(--war-color-surface,#fff))}}` +
    `${s} [role=columnheader]{background:var(--war-grid-header-bg,var(--war-color-surface,#fff))}` +
    `${s} [role=columnheader],${s} [role=gridcell]{border:1px solid var(--war-grid-border-color,var(--war-color-border,#64748b))}` +
    `${s} [role=row]:hover [role=gridcell]{background:var(--war-grid-hover-bg)}` +
    `${s} [aria-selected=true] [role=gridcell]{background:var(--war-grid-selection-bg)}` +
    `${s} [aria-sort]:not([aria-sort=none]){color:var(--war-grid-accent)}` +
    `${s} :focus-visible{outline:2px solid var(--war-grid-focus-ring)}`
  );
}

const named = new Set([
  'transparent',
  'currentcolor',
  'black',
  'white',
  'red',
  'green',
  'blue',
  'gray',
  'grey',
  'orange',
  'purple',
  'teal',
  'navy',
  'yellow',
  'tomato',
  'rebeccapurple',
]);

const colorToken = /(color|bg|fg)/;

/** True when the value is acceptable for the token. Colors are checked, other values only for unsafe characters. */
export function isValidTokenValue(name: string, value: string): boolean {
  const v = typeof value === 'string' ? value.trim() : '';
  if (!v || /[;{}]/.test(v)) return false;
  if (!colorToken.test(name)) return true;
  return (
    /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v) ||
    /^(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\([^()]*(\([^()]*\)[^()]*)*\)$/i.test(
      v,
    ) ||
    /^var\(--[\w-]+(,.*)?\)$/i.test(v) ||
    named.has(v.toLowerCase())
  );
}

function channels(hex: string): [number, number, number] | undefined {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return undefined;
  let h = m[1] as string;
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => Number.parseInt(h.slice(i, i + 2), 16) / 255) as [
    number,
    number,
    number,
  ];
}

/** WCAG contrast ratio of two hex colors, or undefined for other formats. */
export function contrastRatio(a: string, b: string): number | undefined {
  const x = channels(a);
  const y = channels(b);
  if (!x || !y) return undefined;
  const lum = (c: [number, number, number]) => {
    const l = c.map((v) =>
      v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * (l[0] ?? 0) + 0.7152 * (l[1] ?? 0) + 0.0722 * (l[2] ?? 0);
  };
  const p = lum(x);
  const q = lum(y);
  return (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05);
}

/** True when the pair meets the minimum ratio (default 4.5, AA text). Unknown formats pass. */
export function meetsContrast(a: string, b: string, min = 4.5): boolean {
  const r = contrastRatio(a, b);
  return r === undefined || r >= min;
}

export interface TokenOverridesOptions {
  /** Warn on invalid values. Defaults to the development setting. */
  readonly development?: boolean;
  readonly onWarning?: (message: string) => void;
}

export interface TokenOverrides {
  /** Sets a token on the scope. An invalid value removes the override, so the default applies, and returns false. */
  set(name: string, value: string): boolean;
  remove(name: string): void;
  get(name: string): string | undefined;
  getOverrides(): Readonly<Record<string, string>>;
  /** Declarations as a rule, for example `.brand-zone { --war-color-accent: #c2410c; }`. */
  toCss(selector: string): string;
  clear(): void;
}

/** Applies token overrides to one scope element with plain custom properties. */
export function createTokenOverrides(
  scope: HTMLElement,
  options: TokenOverridesOptions = {},
): TokenOverrides {
  const dev = options.development ?? isDevelopment();
  const warn = options.onWarning ?? ((m: string) => console.warn(m));
  const values = new Map<string, string>();
  const check = (name: string) => {
    if (!/^--war-[a-z0-9-]+$/.test(name))
      throw new GridConfigError('name', 'expected a --war-* token name');
  };
  const ctl: TokenOverrides = {
    set(name, value) {
      check(name);
      if (!isValidTokenValue(name, value)) {
        ctl.remove(name);
        if (dev)
          warn(`WarGrid: invalid value for ${name}, the default is used.`);
        return false;
      }
      const v = value.trim();
      scope.style.setProperty(name, v);
      values.set(name, v);
      return true;
    },
    remove(name) {
      check(name);
      scope.style.removeProperty(name);
      values.delete(name);
    },
    get: (name) => values.get(name),
    getOverrides: () => Object.fromEntries(values),
    toCss(selector) {
      const lines = [...values].map(([n, v]) => `  ${n}: ${v};`);
      return `${selector} {\n${lines.join('\n')}\n}`;
    },
    clear() {
      for (const n of [...values.keys()]) ctl.remove(n);
    },
  };
  return ctl;
}
