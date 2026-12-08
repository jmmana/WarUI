import { CARD_TOKENS, type CardToken } from './card-tokens.js';
import { enumOr } from '../../base/variants.js';
import { parseTheme, resolveScheme } from '../spinner/spinner-theme.js';

export const CARD_THEMES = ['auto', 'light', 'dark', 'high-contrast'] as const;
export const CARD_DENSITIES = ['compact', 'comfortable', 'spacious'] as const;
export type WarCardTheme = (typeof CARD_THEMES)[number];
export type WarCardDensity = (typeof CARD_DENSITIES)[number];

function parentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}

/** Density of the nearest page region (`data-war-density`), mapped onto the card scale. */
export function regionDensity(host: Element): WarCardDensity | undefined {
  const map: Record<string, WarCardDensity> = {
    compact: 'compact',
    normal: 'comfortable',
    comfortable: 'spacious',
    spacious: 'spacious',
  };
  for (let node = parentOf(host); node; node = parentOf(node)) {
    if (node.nodeType !== 1) continue;
    const value = (node as Element).getAttribute('data-war-density');
    if (value !== null && map[value]) return map[value];
  }
  return undefined;
}

/** The `data-war-density` value a group writes so that its cards inherit `density`. */
export function regionValue(density: WarCardDensity): string {
  return density === 'comfortable' ? 'normal' : density;
}

const TOKEN_NAME = /^--war-card-[a-z0-9-]+$/;
const FORBIDDEN =
  /[;{}<>\\]|\/\*|url\(|image-set\(|@import|expression\(|javascript:/i;

/** A custom property value that is safe to write into a style, or undefined. */
export function safeTokenValue(value: unknown): string | undefined {
  if (typeof value !== 'string' && typeof value !== 'number') return undefined;
  const text = String(value).trim();
  return text === '' || text.length > 300 || FORBIDDEN.test(text)
    ? undefined
    : text;
}

/** `--war-card-x` from `x`, `--war-card-x` or `war-card-x`; undefined when it is not a card token. */
export function tokenNameOf(name: string): string | undefined {
  const text = name.trim();
  const full = text.startsWith('--') ? text : `--war-card-${text}`;
  return TOKEN_NAME.test(full) && CARD_TOKENS.some((t) => t.name === full)
    ? full
    : undefined;
}

/** Whether a token only repaints (`paint`) or can change box sizes (`layout`); unknown names count as layout. */
export function tokenEffect(name: string): CardToken['affects'] {
  return (
    CARD_TOKENS.find((token) => token.name === tokenNameOf(name))?.affects ??
    'layout'
  );
}

/** Semantic names an application can map onto component tokens. */
export const SEMANTIC_TOKENS: Readonly<Record<string, string>> = {
  surface: '--war-card-background',
  text: '--war-card-foreground',
  'text-subtle': '--war-card-subtitle-color',
  border: '--war-card-border-color',
  divider: '--war-card-divider-color',
  accent: '--war-card-accent-color',
  focus: '--war-card-focus-ring-color',
  radius: '--war-card-radius',
  spacing: '--war-card-padding',
  shadow: '--war-card-shadow-2',
};

export interface CardTokenReport {
  /** Token names that were written. */
  applied: string[];
  /** Entries that were refused and why. */
  rejected: Array<{
    name: string;
    reason: 'unknown-token' | 'unsafe-value' | 'circular' | 'low-contrast';
  }>;
  /** Whether a size-affecting token was written (a paint-only package never forces layout). */
  reflow: boolean;
  /** WCAG contrast of foreground on background when the package defines both as plain colours. */
  contrast: number | null;
  /** Whether the package was applied. */
  ok: boolean;
}

function rgbOf(value: string): [number, number, number] | undefined {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim());
  if (hex) {
    const raw = hex[1]!;
    const full = raw.length === 3 ? [...raw].map((c) => c + c).join('') : raw;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [
      number,
      number,
      number,
    ];
  }
  const rgb = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/i.exec(value);
  return rgb ? [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])] : undefined;
}

function luminance([r, g, b]: [number, number, number]): number {
  const [lr, lg, lb] = [r, g, b].map((channel) => {
    const c = Math.min(255, channel) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/** WCAG contrast ratio of two plain colours (hex or rgb); undefined when either is not one. */
export function contrastOf(a: string, b: string): number | undefined {
  const first = rgbOf(a);
  const second = rgbOf(b);
  if (!first || !second) return undefined;
  const [hi, lo] = [luminance(first), luminance(second)].sort((x, y) => y - x);
  return Math.round(((hi! + 0.05) / (lo! + 0.05)) * 100) / 100;
}

export interface BrandOptions {
  /** Smallest accepted text contrast when the package sets both colours (default 4.5). */
  minContrast?: number;
  /** Apply a package even when its contrast is below `minContrast`. */
  allowLowContrast?: boolean;
}

/** Validates a brand token package without touching any element. */
export function planBrand(
  tokens: Record<string, unknown> | null | undefined,
  options: BrandOptions = {},
): { entries: Map<string, string>; report: CardTokenReport } {
  const entries = new Map<string, string>();
  const report: CardTokenReport = {
    applied: [],
    rejected: [],
    reflow: false,
    contrast: null,
    ok: true,
  };
  for (const [key, raw] of Object.entries(tokens ?? {})) {
    const name = tokenNameOf(key);
    const value = safeTokenValue(raw);
    if (!name) report.rejected.push({ name: key, reason: 'unknown-token' });
    else if (value === undefined)
      report.rejected.push({ name: key, reason: 'unsafe-value' });
    else entries.set(name, value);
  }
  const background = entries.get('--war-card-background');
  const foreground = entries.get('--war-card-foreground');
  if (background && foreground)
    report.contrast = contrastOf(background, foreground) ?? null;
  const min = options.minContrast ?? 4.5;
  if (
    report.contrast !== null &&
    report.contrast < min &&
    !options.allowLowContrast
  ) {
    report.rejected.push({
      name: '--war-card-foreground',
      reason: 'low-contrast',
    });
    report.ok = false;
    entries.clear();
  }
  report.applied = [...entries.keys()];
  report.reflow = report.applied.some((name) => tokenEffect(name) === 'layout');
  return { entries, report };
}

/** Maps semantic names onto component tokens as `var()` references to the application's tokens. */
export function planTokenMap(map: Record<string, unknown> | null | undefined): {
  entries: Map<string, string>;
  report: CardTokenReport;
} {
  const entries = new Map<string, string>();
  const report: CardTokenReport = {
    applied: [],
    rejected: [],
    reflow: false,
    contrast: null,
    ok: true,
  };
  for (const [semantic, raw] of Object.entries(map ?? {})) {
    const target = SEMANTIC_TOKENS[semantic] ?? tokenNameOf(semantic);
    const value = typeof raw === 'string' ? raw.trim() : '';
    const source = /^--[a-z0-9_-]+$/i.test(value)
      ? value
      : /^var\(\s*(--[a-z0-9_-]+)\s*(?:,[^;{}]*)?\)$/i.exec(value)?.[1];
    if (!target)
      report.rejected.push({ name: semantic, reason: 'unknown-token' });
    else if (!source || safeTokenValue(value) === undefined)
      report.rejected.push({ name: semantic, reason: 'unsafe-value' });
    else if (source.startsWith('--war-card-'))
      report.rejected.push({ name: semantic, reason: 'circular' });
    else
      entries.set(target, value.startsWith('var(') ? value : `var(${value})`);
  }
  report.applied = [...entries.keys()];
  report.reflow = report.applied.some((name) => tokenEffect(name) === 'layout');
  return { entries, report };
}

export interface CardTokenInfo extends CardToken {
  /** Computed value on the host; empty when nothing sets it (the documented default applies). */
  value: string;
  /** `inline` set on the host, `inherited` set by an ancestor or theme, `default` the documented fallback. */
  source: 'inline' | 'inherited' | 'default';
}

/** Lists every recognised token with its current computed value on `host`. */
export function inspect(host: HTMLElement): CardTokenInfo[] {
  const computed = host.ownerDocument.defaultView?.getComputedStyle(host);
  return CARD_TOKENS.map((token) => {
    let value = computed?.getPropertyValue(token.name).trim() ?? '';
    for (
      let node = host.parentElement;
      value === '' && node;
      node = node.parentElement
    )
      value = node.style?.getPropertyValue(token.name).trim() ?? '';
    const inline = host.style.getPropertyValue(token.name).trim() !== '';
    return {
      ...token,
      value,
      source: inline ? 'inline' : value !== '' ? 'inherited' : 'default',
    };
  });
}

/**
 * Writes `data-war-theme` on `host` for the requested theme (explicit values
 * and `[data-theme]` / `.dark` ancestors) and removes it again when the card
 * simply follows the system. Returns whether the attribute is owned by the card.
 * It only touches that attribute: no render, no layout.
 */
export function syncHostTheme(
  host: HTMLElement,
  theme: unknown,
  owned: boolean,
): boolean {
  const prefersDark =
    host.ownerDocument.defaultView?.matchMedia?.('(prefers-color-scheme: dark)')
      ?.matches ?? false;
  const requested = enumOr(theme, CARD_THEMES, 'auto');
  const { scheme, source } =
    requested === 'high-contrast'
      ? { scheme: requested, source: 'explicit' as const }
      : resolveScheme(host, parseTheme(requested), prefersDark);
  if (source === 'explicit' || source === 'bridge') {
    if (host.getAttribute('data-war-theme') !== scheme)
      host.setAttribute('data-war-theme', scheme);
    return true;
  }
  if (owned) host.removeAttribute('data-war-theme');
  return false;
}
