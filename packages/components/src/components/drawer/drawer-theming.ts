import type { WarDrawerMode, WarDrawerModeMap } from './war-drawer.js';

/* ---------- accessibility: inert exclusions and live regions (A05-F17/F20) ---------- */

/** Elements that must stay interactive and exposed while a modal drawer is open. */
export function warDrawerInertExclusions(
  root: ParentNode,
  exclude: readonly (string | Element)[] = [],
): Element[] {
  const found = new Set<Element>();
  for (const el of root.querySelectorAll(
    '[data-war-inert-exclude],[data-war-live-region],[role=status],[role=alert],[aria-live]',
  ))
    found.add(el);
  for (const item of exclude) {
    if (typeof item === 'string')
      for (const el of root.querySelectorAll(item)) found.add(el);
    else found.add(item);
  }
  return [...found];
}

/** Which top-level page children to make inert: everything not containing an exclusion. */
export function warDrawerInertTargets(
  container: HTMLElement,
  exclusions: readonly Element[],
): Element[] {
  return [...container.children].filter(
    (child) =>
      !exclusions.some(
        (ex) => child === ex || child.contains(ex) || ex.contains(child),
      ),
  );
}

/** Layer for toasts relative to the topmost drawer; above by default. */
export function warDrawerToastLayer(
  topDrawerZIndex: number,
  toastLayerZIndex?: number,
): number {
  return toastLayerZIndex ?? topDrawerZIndex + 1;
}

/* ---------- compound API and templates (A06-F16/F21) ---------- */

export interface WarDrawerCompoundParts {
  root: HTMLElement;
  trigger: HTMLButtonElement;
  title: HTMLElement;
  description: HTMLElement;
  close: HTMLButtonElement;
}

/** Wire trigger, title, description and close buttons around a drawer element. */
export function warDrawerCompound(
  drawer: HTMLElement & { open: boolean },
  parts: Partial<Omit<WarDrawerCompoundParts, 'root'>>,
): () => void {
  const off: (() => void)[] = [];
  const on = (el: HTMLElement | undefined, set: boolean) => {
    if (!el) return;
    const fn = () => {
      drawer.open = set;
    };
    el.addEventListener('click', fn);
    off.push(() => el.removeEventListener('click', fn));
  };
  on(parts.trigger, true);
  on(parts.close, false);
  if (!drawer.id)
    drawer.id = `war-drawer-${Math.random().toString(36).slice(2, 8)}`;
  parts.trigger?.setAttribute('aria-controls', drawer.id);
  if (parts.title) {
    parts.title.id ||= `${drawer.id}-title`;
    drawer.setAttribute('aria-labelledby', parts.title.id);
  }
  if (parts.description) {
    parts.description.id ||= `${drawer.id}-desc`;
    drawer.setAttribute('aria-describedby', parts.description.id);
  }
  return () => off.forEach((fn) => fn());
}

export interface WarDrawerTemplates {
  header?: string;
  footer?: string;
  loading?: string;
  empty?: string;
}

/** Merge global defaults with local templates; local wins unless `inherit` is false. */
export function warDrawerResolveTemplates(
  defaults: WarDrawerTemplates,
  local: WarDrawerTemplates = {},
  inherit = true,
): WarDrawerTemplates {
  return inherit ? { ...defaults, ...local } : { ...local };
}

/* ---------- initial mode for SSR (A09-F22) ---------- */

/** Resolve the mode for a width before hydration, from a min-width map. */
export function warDrawerResolveInitialMode(
  map: WarDrawerModeMap | undefined,
  width: number | undefined,
  fallback: WarDrawerMode = 'temporary',
  strategy: 'initial' | 'viewport' = 'initial',
): WarDrawerMode {
  if (!map || strategy === 'initial' || width === undefined) return fallback;
  const keys = Object.keys(map)
    .map(Number)
    .filter((k) => k <= width)
    .sort((a, b) => b - a);
  return keys.length ? map[keys[0]!]! : fallback;
}

/* ---------- messages (A10-F19) ---------- */

/** `{name}`, `{n, number}` and `{n, plural, one {...} other {...}}` interpolation. */
export function warDrawerFormatMessage(
  template: string,
  params: Record<string, string | number> = {},
  locale = 'en',
  numberingSystem?: string,
): string {
  const nf = new Intl.NumberFormat(
    numberingSystem ? `${locale}-u-nu-${numberingSystem}` : locale,
  );
  const rules = new Intl.PluralRules(locale);
  return template
    .replace(
      /\{(\w+),\s*plural,\s*((?:\w+\s*\{[^}]*\}\s*)+)\}/g,
      (_m, key: string, body: string) => {
        const n = Number(params[key]);
        const cases = new Map<string, string>();
        for (const c of body.matchAll(/(\w+)\s*\{([^}]*)\}/g))
          cases.set(c[1]!, c[2]!);
        const text = cases.get(rules.select(n)) ?? cases.get('other') ?? '';
        return text.replace(/#/g, nf.format(n));
      },
    )
    .replace(/\{(\w+),\s*number\}/g, (_m, key: string) =>
      nf.format(Number(params[key])),
    )
    .replace(/\{(\w+)\}/g, (m, key: string) =>
      key in params ? String(params[key]) : m,
    );
}

/* ---------- theme (A11-F16/F18/F21) ---------- */

export const WAR_DRAWER_LAYERS = [
  'war.tokens',
  'war.base',
  'war.theme',
  'war.components',
] as const;

/** Wrap CSS in a cascade layer, or return it as is for the unlayered fallback. */
export function warDrawerLayerCss(
  css: string,
  layer: (typeof WAR_DRAWER_LAYERS)[number] | null,
): string {
  return layer ? `@layer ${layer} {\n${css}\n}` : css;
}

/** Apply a stored theme before first paint; returns the applied value. */
export function warDrawerInitTheme(
  root: HTMLElement,
  storage: Pick<Storage, 'getItem'> | undefined,
  key = 'war-theme',
  fallback = 'light',
): string {
  let value: string | null = null;
  try {
    value = storage?.getItem(key) ?? null;
  } catch {
    value = null;
  }
  const theme = value ?? fallback;
  root.setAttribute('data-war-theme', theme);
  return theme;
}

export type Channels = readonly [number, number, number];

/** Executes luminance. */
export function luminance([r, g, b]: Channels): number {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** WCAG contrast ratio between two colours given as 0-255 channel triples. */
export function warDrawerContrastRatio(a: Channels, b: Channels): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

export interface WarDrawerContrastPair {
  name: string;
  foreground: Channels;
  background: Channels;
}

export interface WarDrawerAuditReport {
  level: 'AA' | 'AAA';
  pass: boolean;
  results: { name: string; ratio: number; required: number; pass: boolean }[];
}

/** Machine-readable contrast audit of token pairs (normal text thresholds). */
export function warDrawerAuditContrast(
  pairs: readonly WarDrawerContrastPair[],
  level: 'AA' | 'AAA' = 'AA',
): WarDrawerAuditReport {
  const required = level === 'AAA' ? 7 : 4.5;
  const results = pairs.map((p) => {
    const ratio =
      Math.round(warDrawerContrastRatio(p.foreground, p.background) * 100) /
      100;
    return { name: p.name, ratio, required, pass: ratio >= required };
  });
  return { level, pass: results.every((r) => r.pass), results };
}
