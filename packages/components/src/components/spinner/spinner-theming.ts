import {
  SPINNER_THEMES,
  ancestorTheme,
  parseTheme,
  resolveScheme,
  watchTheme,
  type AncestorTheme,
  type WarSpinnerTheme,
} from './spinner-theme.js';
import {
  SPINNER_TOKENS,
  registerSpinnerTokens,
  type SpinnerToken,
} from './spinner-tokens.js';

export {
  SPINNER_THEMES,
  SPINNER_TOKENS,
  ancestorTheme,
  parseTheme,
  registerSpinnerTokens,
  resolveScheme,
  watchTheme,
  type AncestorTheme,
  type SpinnerToken,
  type WarSpinnerTheme,
};

/** Typed map of `--war-spinner-*` design tokens for scoped theming and brand kits. */
export interface WarSpinnerTokenValues {
  size?: string;
  strokeWidth?: number | string;
  color?: string;
  trackColor?: string;
  speed?: string;
  labelColor?: string;
  labelSize?: string;
  labelFont?: string;
  gap?: string;
  backdropBg?: string;
  backdropBlur?: string;
  cardRadius?: string;
  cardPadding?: string;
  /** Additional `--war-spinner-*` custom property overrides. */
  custom?: Readonly<Record<string, string>>;
}

/** Semantic tone palette backed purely by WarUI design tokens. */
export interface WarSpinnerPalette {
  color: string;
  trackColor: string;
}

/** Brand theme kit produced by {@link createBrandSpinnerKit}. */
export interface WarSpinnerBrandKit {
  readonly name: string;
  readonly selector: string;
  readonly tokens: Readonly<WarSpinnerTokenValues>;
  readonly css: string;
  apply(target: HTMLElement): () => void;
  createStyleSheet(doc?: Document): CSSStyleSheet | undefined;
  adopt(target: Document | ShadowRoot): () => void;
}

export const SPINNER_TOKEN_MAP: Readonly<
  Record<keyof Omit<WarSpinnerTokenValues, 'custom'>, string>
> = {
  size: '--war-spinner-size',
  strokeWidth: '--war-spinner-stroke-width',
  color: '--war-spinner-color',
  trackColor: '--war-spinner-track-color',
  speed: '--war-spinner-speed',
  labelColor: '--war-spinner-label-color',
  labelSize: '--war-spinner-label-size',
  labelFont: '--war-spinner-label-font',
  gap: '--war-spinner-gap',
  backdropBg: '--war-spinner-backdrop-bg',
  backdropBlur: '--war-spinner-backdrop-blur',
  cardRadius: '--war-spinner-card-radius',
  cardPadding: '--war-spinner-card-padding',
};

/** Token-driven semantic color palettes guaranteed free of hardcoded color literals. */
export const SPINNER_BRAND_PALETTES: Readonly<
  Record<'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'current', WarSpinnerPalette>
> = {
  primary: {
    color: 'var(--war-color-primary)',
    trackColor: 'var(--war-color-border-subtle)',
  },
  neutral: {
    color: 'var(--war-color-on-surface)',
    trackColor: 'color-mix(in srgb, var(--war-color-on-surface) 18%, transparent)',
  },
  success: {
    color: 'var(--war-color-success)',
    trackColor: 'color-mix(in srgb, var(--war-color-success) 22%, transparent)',
  },
  warning: {
    color: 'var(--war-color-warning)',
    trackColor: 'color-mix(in srgb, var(--war-color-warning) 22%, transparent)',
  },
  danger: {
    color: 'var(--war-color-danger)',
    trackColor: 'color-mix(in srgb, var(--war-color-danger) 22%, transparent)',
  },
  current: {
    color: 'currentColor',
    trackColor: 'color-mix(in srgb, currentColor 22%, transparent)',
  },
};

function sanitizeCssValue(value: number | string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const text = String(value).trim();
  if (text === '' || /[;{}]/.test(text)) return undefined;
  return text;
}

function sanitizeSelector(selector: string): string {
  const trimmed = selector.trim();
  if (trimmed === '' || /[{}]/.test(trimmed)) return ':root';
  return trimmed;
}

/** Converts a {@link WarSpinnerTokenValues} object into validated `[property, value]` entries. */
export function toSpinnerTokenEntries(
  tokens: WarSpinnerTokenValues,
): [string, string][] {
  const entries: [string, string][] = [];
  for (const [key, cssVar] of Object.entries(SPINNER_TOKEN_MAP)) {
    const raw = tokens[key as keyof Omit<WarSpinnerTokenValues, 'custom'>];
    const value = sanitizeCssValue(raw);
    if (value !== undefined) entries.push([cssVar, value]);
  }
  if (tokens.custom) {
    for (const [name, raw] of Object.entries(tokens.custom)) {
      if (!name.startsWith('--war-spinner-') || /[:;{}\s]/.test(name)) continue;
      const value = sanitizeCssValue(raw);
      if (value !== undefined) entries.push([name, value]);
    }
  }
  return entries;
}

/** Serializes spinner tokens into a CSP-friendly CSS rule block. */
export function createSpinnerThemeCss(
  tokens: WarSpinnerTokenValues,
  selector = ':root',
): string {
  const entries = toSpinnerTokenEntries(tokens);
  if (entries.length === 0) return '';
  const body = entries.map(([name, value]) => `  ${name}: ${value};`).join('\n');
  return `${sanitizeSelector(selector)} {\n${body}\n}`;
}

/**
 * Applies `--war-spinner-*` tokens inline to a scoped container or `<war-spinner>`
 * and returns a restore callback that reverts modified properties.
 */
export function applySpinnerTheme(
  target: HTMLElement,
  tokens: WarSpinnerTokenValues,
): () => void {
  const entries = toSpinnerTokenEntries(tokens);
  const previous = new Map<string, string>();
  for (const [name, value] of entries) {
    previous.set(name, target.style.getPropertyValue(name));
    target.style.setProperty(name, value);
  }
  return () => {
    for (const [name, prev] of previous) {
      if (prev) target.style.setProperty(name, prev);
      else target.style.removeProperty(name);
    }
  };
}

/**
 * Creates a Constructable `CSSStyleSheet` (zero `<style>` tags, CSP-safe) for
 * the given document or secondary popout window.
 */
export function createSpinnerStyleSheet(
  tokens: WarSpinnerTokenValues,
  selector = ':root',
  doc: Document | undefined = typeof document !== 'undefined' ? document : undefined,
): CSSStyleSheet | undefined {
  const cssText = createSpinnerThemeCss(tokens, selector);
  if (!cssText) return undefined;
  const SheetCtor =
    (doc?.defaultView as { CSSStyleSheet?: typeof CSSStyleSheet } | null)?.CSSStyleSheet ??
    globalThis.CSSStyleSheet;
  if (typeof SheetCtor !== 'function') return undefined;
  try {
    const sheet = new SheetCtor();
    if (typeof sheet.replaceSync !== 'function') return undefined;
    sheet.replaceSync(cssText);
    return sheet;
  } catch {
    return undefined;
  }
}

/**
 * Adopts a Constructable `CSSStyleSheet` onto a `Document` or `ShadowRoot`
 * (including popout windows) and returns a detach cleanup callback.
 */
export function adoptSpinnerTheme(
  target: Document | ShadowRoot,
  tokens: WarSpinnerTokenValues,
  selector = ':root',
): () => void {
  const doc = 'ownerDocument' in target ? target.ownerDocument : target;
  const sheet = createSpinnerStyleSheet(tokens, selector, doc ?? undefined);
  if (!sheet || !('adoptedStyleSheets' in target)) return () => {};
  try {
    const host = target as { adoptedStyleSheets: CSSStyleSheet[] };
    const existing = host.adoptedStyleSheets ?? [];
    host.adoptedStyleSheets = [...existing, sheet];
    return () => {
      host.adoptedStyleSheets = (host.adoptedStyleSheets ?? []).filter(
        (item) => item !== sheet,
      );
    };
  } catch {
    return () => {};
  }
}

/** Builds a reusable, zero-literal brand theme kit for `<war-spinner>`. */
export function createBrandSpinnerKit(
  name: string,
  tokens: WarSpinnerTokenValues,
  selector = ':root',
): WarSpinnerBrandKit {
  const frozenTokens = Object.freeze({ ...tokens });
  const normalizedSelector = sanitizeSelector(selector);
  const css = createSpinnerThemeCss(frozenTokens, normalizedSelector);
  return {
    name,
    selector: normalizedSelector,
    tokens: frozenTokens,
    css,
    apply: (target) => applySpinnerTheme(target, frozenTokens),
    createStyleSheet: (doc) =>
      createSpinnerStyleSheet(frozenTokens, normalizedSelector, doc),
    adopt: (target) => adoptSpinnerTheme(target, frozenTokens, normalizedSelector),
  };
}
