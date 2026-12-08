import { css, type ReactiveController } from 'lit';
import {
  colorScale,
  contrastRatio,
  createTheme,
  definePalette,
  exportTokens as exportBaseTokens,
  fontScale as scaleFonts,
  paletteTokens,
  palettes,
  themes,
  type BrandInput,
  type BrandTheme,
  type ColorPalette,
  type ContrastCheck,
  type PaletteName,
} from '@warlockcode/warui-themes';
import { enumOr } from '../../base/variants.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  applyNonceSheet,
  nearestAncestor,
  tokensToCss,
} from '../copy-button/copy-theming.js';
import { watchTheme } from '../spinner/spinner-theme.js';
import { TOOLTIP_TOKENS } from './tooltip-tokens.js';
import type { WarTooltip } from './war-tooltip.js';

export { TOOLTIP_TOKENS, type TooltipToken } from './tooltip-tokens.js';
export {
  colorScale as tooltipColorScale,
  definePalette as defineTooltipPalette,
  palettes as tooltipPalettes,
  type BrandInput as TooltipBrandInput,
  type BrandTheme as TooltipBrandTheme,
  type ColorPalette as TooltipColorPalette,
  type ContrastCheck as TooltipContrastCheck,
  type PaletteName as TooltipPaletteName,
};

export const TOOLTIP_THEMES = [
  'auto',
  'light',
  'dark',
  'high-contrast',
] as const;
export const TOOLTIP_DENSITIES = [
  'normal',
  'compact',
  'comfortable',
  'spacious',
] as const;
/** Reflected on the host as `:state()` and in the space-separated `data-state` attribute. The list is stable. */
export const TOOLTIP_STATES = [
  'open',
  'hovered',
  'focused',
  'selected',
  'disabled',
  'loading',
  'empty',
] as const;
/** Exposed `::part()` names. The list is stable. */
export const TOOLTIP_PARTS = [
  'trigger',
  'tooltip',
  'bubble',
  'header',
  'icon',
  'title',
  'shortcut',
  'image',
  'content',
  'status',
  'error',
  'more',
  'actions',
  'skeleton',
  'empty',
  'arrow',
  'print-hints',
  'field-help',
  'debug',
  'text-alternative',
  'announcer',
  'diagnostics',
] as const;

export type WarTooltipTheme = (typeof TOOLTIP_THEMES)[number];
export type WarTooltipDensity = (typeof TOOLTIP_DENSITIES)[number];
export type WarTooltipCssState = (typeof TOOLTIP_STATES)[number];
export type WarTooltipPart = (typeof TOOLTIP_PARTS)[number];
export type WarTooltipScheme = 'light' | 'dark' | 'high-contrast';

const SCHEMES = ['light', 'dark', 'high-contrast'] as const;
const scheme = (value: string | null): WarTooltipScheme | undefined =>
  SCHEMES.find((name) => name === value?.trim().toLowerCase());

/** Theme and mechanism requested by the nearest ancestor region, crossing shadow roots. */
export function regionScheme(
  host: Element,
): { scheme: WarTooltipScheme; source: 'war' | 'bridge' } | undefined {
  return nearestAncestor(host, (element) => {
    const war = scheme(element.getAttribute('data-war-theme'));
    if (war) return { scheme: war, source: 'war' as const };
    const named =
      scheme(element.getAttribute('data-theme')) ??
      (element.classList.contains('dark')
        ? 'dark'
        : element.classList.contains('light')
          ? 'light'
          : undefined);
    return named ? { scheme: named, source: 'bridge' as const } : undefined;
  });
}

/** Colour scheme of `host`: an explicit `theme` wins, then the nearest region, then the system. */
export function resolveTooltipTheme(
  host: Element,
  theme: unknown,
  prefersDark: boolean,
  ownsAttribute = false,
): {
  scheme: WarTooltipScheme;
  source: 'explicit' | 'self' | 'war' | 'bridge' | 'system';
} {
  const requested = enumOr(theme, TOOLTIP_THEMES, 'auto');
  if (requested !== 'auto') return { scheme: requested, source: 'explicit' };
  const own = ownsAttribute
    ? undefined
    : scheme(host.getAttribute('data-war-theme'));
  if (own) return { scheme: own, source: 'self' };
  return (
    regionScheme(host) ?? {
      scheme: prefersDark ? 'dark' : 'light',
      source: 'system',
    }
  );
}

const REGION_DENSITY: Record<string, 'compact' | 'comfortable' | 'spacious'> = {
  compact: 'compact',
  normal: 'comfortable',
  comfortable: 'spacious',
  spacious: 'spacious',
};

/** Density of the nearest `data-war-density` region, mapped onto the tooltip scale. */
export function regionDensity(
  host: Element,
): 'compact' | 'comfortable' | 'spacious' | undefined {
  return nearestAncestor(host, (element) => {
    const value = element.getAttribute('data-war-density');
    return value !== null ? REGION_DENSITY[value] : undefined;
  });
}

// ---- Tokens, contrast and export -------------------------------------------

const TOKEN_NAME = /^--war-[a-z0-9-]+$/;
const FORBIDDEN =
  /[;{}<>\\]|\/\*|url\(|image-set\(|@import|expression\(|javascript:/i;

/** A custom property value that is safe to write into a style sheet, or undefined. */
export function safeTooltipValue(value: unknown): string | undefined {
  if (typeof value !== 'string' && typeof value !== 'number') return undefined;
  const text = String(value).trim();
  return text === '' || text.length > 300 || FORBIDDEN.test(text)
    ? undefined
    : text;
}

/** Keeps only `--war-*` names with safe values. */
export function safeTooltipTokens(
  tokens: Record<string, unknown> | null | undefined,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [name, raw] of Object.entries(tokens ?? {})) {
    const value = safeTooltipValue(raw);
    if (TOKEN_NAME.test(name) && value !== undefined) result[name] = value;
  }
  return result;
}

export interface TooltipContrastRow {
  name: string;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
  pass: boolean;
}

/** Contrast of every default text and border pairing of the bubble in `theme`. */
export function tooltipContrastReport(
  theme: WarTooltipScheme = 'light',
): TooltipContrastRow[] {
  const colors = themes[theme] as Record<string, string>;
  const strict = theme === 'high-contrast';
  const text = strict ? 7 : 4.5;
  const graphic = strict ? 4.5 : 3;
  const pairs: [string, string, string, number][] = [
    ['bubble text on bubble', colors['surface']!, colors['on-surface']!, text],
    ['bubble on page', colors['on-surface']!, colors['surface']!, graphic],
    [
      'brand bubble text on brand',
      colors['on-primary']!,
      colors['primary']!,
      text,
    ],
    ['focus ring on page', colors['focus-ring']!, colors['surface']!, graphic],
  ];
  if (strict)
    pairs.push([
      'border on page',
      colors['on-surface']!,
      colors['surface']!,
      7,
    ]);
  return pairs.map(([name, foreground, background, required]) => {
    const ratio =
      Math.round((contrastRatio(foreground, background) ?? 0) * 100) / 100;
    return {
      name,
      foreground,
      background,
      ratio,
      required,
      pass: ratio >= required,
    };
  });
}

/**
 * Every tooltip token as plain CSS for design tools: the base theme tokens, the
 * documented `--war-tooltip-*` defaults and, with `contrast`, a comment with the
 * ratio of every colour pair. `overrides` replace the defaults.
 */
export function exportTooltipTokens(
  theme: WarTooltipScheme = 'light',
  scope = ':root',
  options: { contrast?: boolean; overrides?: Record<string, string> } = {},
): string {
  const base = exportBaseTokens(theme, scope).replace(/\n$/, '');
  const values = new Map(
    TOOLTIP_TOKENS.map((token) => [token.name, token.default] as const),
  );
  for (const [name, value] of Object.entries(
    safeTooltipTokens(options.overrides),
  ))
    values.set(name, value);
  const lines = [...values].map(([name, value]) => `  ${name}: ${value};`);
  const block = `${scope} {\n${lines.join('\n')}\n}\n`;
  const report = options.contrast
    ? `/* Tooltip contrast, ${theme} theme\n${tooltipContrastReport(theme)
        .map(
          (row) =>
            ` * ${row.name}: ${row.ratio.toFixed(2)}:1 (needs ${row.required}:1) ${row.pass ? 'pass' : 'FAIL'}`,
        )
        .join('\n')}\n */\n`
    : '';
  return `${report}${base}\n${block}`;
}

/** Builds a complete theme from a few brand values and checks the bubble contrast. */
export function createTooltipTheme(brand: BrandInput): BrandTheme {
  const base = createTheme(brand);
  const tokens: Record<string, string> = { ...base.tokens };
  const primary = tokens['--war-color-primary'];
  const onPrimary = tokens['--war-color-on-primary'];
  if (primary) tokens['--war-tooltip-background'] = primary;
  if (onPrimary) tokens['--war-tooltip-color'] = onPrimary;
  if (tokens['--war-radius-md'])
    tokens['--war-tooltip-radius'] = tokens['--war-radius-md'];
  if (tokens['--war-font-family'])
    tokens['--war-tooltip-font-family'] = tokens['--war-font-family'];
  if (primary) tokens['--war-tooltip-focus-ring-color'] = primary;
  const surface = themes[brand.scheme ?? 'light'].surface;
  const contrast: ContrastCheck[] = [...base.contrast];
  if (primary && onPrimary) {
    const ratio =
      Math.round((contrastRatio(onPrimary, primary) ?? 0) * 100) / 100;
    contrast.push({
      name: 'tooltip text on tooltip surface',
      foreground: onPrimary,
      background: primary,
      ratio,
      required: 4.5,
      pass: ratio >= 4.5,
    });
    const edge = Math.round((contrastRatio(primary, surface) ?? 0) * 100) / 100;
    contrast.push({
      name: 'tooltip surface on page',
      foreground: primary,
      background: surface,
      ratio: edge,
      required: 3,
      pass: edge >= 3,
    });
  }
  return {
    tokens,
    contrast,
    ok: contrast.every((check) => check.pass),
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]="'>*-]+$/.test(scope))
        throw new TypeError(`Invalid scope selector: ${scope}`);
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}

/** Parses a brand attribute (`#hex` or a JSON `BrandInput`) or object. */
export function parseTooltipBrand(
  input: string | BrandInput | null | undefined,
): BrandInput | undefined {
  if (!input) return undefined;
  if (typeof input === 'object') return input;
  const text = input.trim();
  if (!text.startsWith('{')) return text ? { color: text } : undefined;
  try {
    const parsed = JSON.parse(text) as Partial<BrandInput>;
    return typeof parsed.color === 'string'
      ? (parsed as BrandInput)
      : undefined;
  } catch {
    return undefined;
  }
}

export interface TooltipPaletteReport {
  kind: ColorPalette['kind'];
  colorBlindSafe: boolean;
  /** Palette colour used for the bubble border (best contrast on the bubble). */
  accent: string;
  accentRatio: number;
  /** Palette colour used for the trigger underline (best contrast on the page). */
  triggerAccent: string;
  triggerRatio: number;
  /** True when both accents reach 3:1; colour is never the only cue either way. */
  pass: boolean;
}

function resolvePalette(
  palette: ColorPalette | readonly string[] | string | null | undefined,
): ColorPalette | undefined {
  if (!palette) return undefined;
  if (typeof palette === 'string')
    return (palettes as Record<string, ColorPalette>)[palette];
  if (Array.isArray(palette)) {
    try {
      return definePalette('categorical', palette as readonly string[]);
    } catch {
      return undefined;
    }
  }
  return palette as ColorPalette;
}

function bestAgainst(colors: readonly string[], background: string) {
  let best = { color: colors[0] ?? '', ratio: 0 };
  for (const color of colors) {
    const ratio =
      Math.round((contrastRatio(color, background) ?? 0) * 100) / 100;
    if (ratio > best.ratio) best = { color, ratio };
  }
  return best;
}

/** Which palette colours the tooltip uses and how readable they are in `theme`. */
export function tooltipPaletteReport(
  palette: PaletteName | ColorPalette | readonly string[],
  theme: WarTooltipScheme = 'light',
): TooltipPaletteReport | undefined {
  const found = resolvePalette(palette);
  if (!found) return undefined;
  const colors = themes[theme] as Record<string, string>;
  const accent = bestAgainst(found.colors, colors['on-surface']!);
  const trigger = bestAgainst(found.colors, colors['surface']!);
  return {
    kind: found.kind,
    colorBlindSafe: found.colorBlindSafe,
    accent: accent.color,
    accentRatio: accent.ratio,
    triggerAccent: trigger.color,
    triggerRatio: trigger.ratio,
    pass: accent.ratio >= 3 && trigger.ratio >= 3,
  };
}

/** `--war-palette-N` tokens plus the accent bindings of the bubble and trigger. */
export function tooltipPaletteTokens(
  palette: PaletteName | ColorPalette | readonly string[],
  theme: WarTooltipScheme = 'light',
  count = 5,
): Record<string, string> {
  const found = resolvePalette(palette);
  if (!found) throw new RangeError('Unknown palette');
  const report = tooltipPaletteReport(found, theme)!;
  return {
    ...paletteTokens(found, Math.max(1, Math.min(32, Math.floor(count)))),
    '--war-tooltip-accent': report.accent,
    '--war-tooltip-trigger-accent': report.triggerAccent,
  };
}

// ---- Scoped themes -----------------------------------------------------------

export interface TooltipThemeProviderOptions {
  theme?: WarTooltipScheme;
  density?: 'compact' | 'comfortable' | 'spacious';
  tokens?: Readonly<Record<string, string>>;
}

const REGION_VALUE = {
  compact: 'compact',
  comfortable: 'normal',
  spacious: 'comfortable',
} as const;

/**
 * Applies a theme to one region (a card, a dialog) without touching `:root`.
 * Tooltips below it, and the bubbles they portal, follow the nearest region.
 * Only tokens that differ from what the region already inherits are written.
 */
export class TooltipThemeProvider {
  #written = new Set<string>();
  #ownsTheme = false;
  #ownsDensity = false;
  constructor(
    readonly target: HTMLElement,
    options: TooltipThemeProviderOptions = {},
  ) {
    this.apply(options);
  }

  /** Names of the tokens currently written on the region. */
  get writtenTokens(): readonly string[] {
    return [...this.#written];
  }

  apply(options: TooltipThemeProviderOptions): readonly string[] {
    const { target } = this;
    const theme = scheme(options.theme ?? null);
    if (theme) {
      target.setAttribute('data-war-theme', theme);
      this.#ownsTheme = true;
    } else if (this.#ownsTheme) {
      target.removeAttribute('data-war-theme');
      this.#ownsTheme = false;
    }
    if (options.density && options.density in REGION_VALUE) {
      target.setAttribute('data-war-density', REGION_VALUE[options.density]);
      this.#ownsDensity = true;
    } else if (this.#ownsDensity) {
      target.removeAttribute('data-war-density');
      this.#ownsDensity = false;
    }
    const wanted = safeTooltipTokens(options.tokens);
    const inherited = target.parentElement
      ? target.ownerDocument.defaultView?.getComputedStyle(target.parentElement)
      : undefined;
    for (const name of [...this.#written])
      if (!(name in wanted)) {
        target.style.removeProperty(name);
        this.#written.delete(name);
      }
    for (const [name, value] of Object.entries(wanted)) {
      if (inherited?.getPropertyValue(name).trim() === value) {
        if (this.#written.delete(name)) target.style.removeProperty(name);
      } else {
        target.style.setProperty(name, value);
        this.#written.add(name);
      }
    }
    return this.writtenTokens;
  }

  /** Removes everything this provider wrote. */
  release(): void {
    this.apply({});
  }
}

// ---- Styles ------------------------------------------------------------------

/** Theme, density, focus and unstyled rules; also injected into portalled bubbles. */
export const tooltipThemeStyles = css`
  [part~='tooltip'] {
    --_tip-outline: var(
      --war-tooltip-border-color,
      var(--_tip-severity, var(--war-tooltip-accent, transparent))
    );
    font-family: var(
      --war-tooltip-font-family,
      var(--war-font-family, inherit)
    );
    font-weight: var(--war-tooltip-font-weight, inherit);
    line-height: var(
      --war-tooltip-line-height,
      var(--war-line-height-normal, 1.5)
    );
    font-variant-numeric: var(--war-tooltip-numeric, tabular-nums);
  }
  [part='title'] {
    font-weight: var(
      --war-tooltip-title-weight,
      var(--war-font-weight-semibold, 600)
    );
    color: var(--war-tooltip-title-color, inherit);
  }
  [part~='tooltip'][data-density='spacious'] {
    padding-block: calc(
      var(
          --war-tooltip-padding-block,
          var(--_tip-padding-block, var(--war-space-xs, 0.25rem))
        ) *
        1.5
    );
    padding-inline: calc(
      var(
          --war-tooltip-padding-inline,
          var(--_tip-padding-inline, var(--war-space-sm, 0.5rem))
        ) *
        1.25
    );
  }
  [part~='tooltip'][data-density='compact'] {
    padding-inline: calc(
      var(
          --war-tooltip-padding-inline,
          var(--_tip-padding-inline, var(--war-space-sm, 0.5rem))
        ) *
        0.8
    );
  }
  [part~='tooltip'] button,
  [part='more'],
  [part='field-help'] {
    min-block-size: var(--war-tooltip-min-target-size, 1.5rem);
    min-inline-size: var(--war-tooltip-min-target-size, 1.5rem);
  }
  @media (pointer: coarse) {
    [part~='tooltip'] button,
    [part='more'],
    [part='field-help'] {
      min-block-size: max(var(--war-tooltip-min-target-size, 1.5rem), 2.75rem);
      min-inline-size: max(var(--war-tooltip-min-target-size, 1.5rem), 2.75rem);
    }
  }
  [part~='tooltip']:focus-visible,
  [part~='tooltip'] :focus-visible,
  [part='field-help']:focus-visible {
    outline: var(--war-tooltip-focus-ring-width, 2px) solid
      var(
        --war-tooltip-focus-ring-color,
        var(--war-color-focus-ring, Highlight)
      ) !important;
    outline-offset: 2px !important;
  }
  [part~='tooltip'][data-scheme='high-contrast'] {
    --_tip-variant-surface: var(--war-color-surface, Canvas);
    --_tip-variant-ink: var(--war-color-on-surface, CanvasText);
    --_tip-outline: var(
      --war-tooltip-hc-border-color,
      var(--war-color-on-surface, CanvasText)
    );
    border-width: var(--war-tooltip-hc-border-width, 2px);
    box-shadow: none;
  }
  [part~='tooltip'][data-scheme='high-contrast']:focus-visible,
  [part~='tooltip'][data-scheme='high-contrast'] :focus-visible,
  [part='field-help']:focus-visible {
    outline-width: max(
      3px,
      var(--war-tooltip-focus-ring-width, 2px)
    ) !important;
  }
  [part~='tooltip'][data-unstyled] {
    --_tip-surface: var(--war-tooltip-background, transparent);
    --_tip-ink: var(--war-tooltip-color, currentColor);
    --_tip-outline: var(--war-tooltip-border-color, transparent);
    border-radius: var(--war-tooltip-radius, 0);
    box-shadow: var(--war-tooltip-shadow, none);
  }
  [part='empty'][hidden],
  [part='header'][hidden] {
    display: none;
  }
  :host([data-palette]) [part='trigger'] ::slotted(*) {
    text-decoration: underline dotted;
    text-decoration-color: var(--war-tooltip-trigger-accent, currentColor);
    text-underline-offset: 0.2em;
  }
`;

// ---- Controller --------------------------------------------------------------

const DISABLED = ':disabled, [aria-disabled="true"]';
const SELECTED =
  '[aria-selected="true"], [aria-pressed="true"], [aria-checked="true"]';

/** Theme, density, state and token plumbing of `war-tooltip`; it owns no other behaviour. */
export class TooltipThemeController implements ReactiveController {
  #ownsAttribute = false;
  #scheme: WarTooltipScheme = 'light';
  #sheet = '';
  #clearSheet: (() => void) | undefined;
  #stop: Array<() => void> = [];
  #hovered = false;
  #focused = false;
  #open = false;
  #internals: ElementInternals | undefined;
  #tokens: Record<string, string> = {};
  #brand: BrandTheme | undefined;
  #brandError: string | undefined;

  constructor(private readonly host: WarTooltip) {
    host.addController(this);
    try {
      this.#internals = host.attachInternals();
    } catch {
      this.#internals = undefined;
    }
  }

  /** The scheme the bubble renders in. */
  get scheme(): WarTooltipScheme {
    return this.#scheme;
  }

  /** The density in effect; `normal` follows the page region, then `WarUIConfig`. */
  get density(): 'compact' | 'comfortable' | 'spacious' {
    const own = enumOr(this.host.density, TOOLTIP_DENSITIES, 'normal');
    if (own !== 'normal') return own;
    const config = (WarUIConfig.get() as { density?: unknown }).density;
    return (
      regionDensity(this.host) ??
      enumOr(
        config,
        ['compact', 'comfortable', 'spacious'] as const,
        'comfortable',
      )
    );
  }

  /** Tokens written by `brand`, `palette`, `colorScale`, `fontScale` and `tokens`. */
  get appliedTokens(): Readonly<Record<string, string>> {
    return this.#tokens;
  }

  get brandReport():
    { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined {
    if (this.#brand)
      return { ok: this.#brand.ok, contrast: this.#brand.contrast };
    return this.#brandError
      ? { ok: false, contrast: [], error: this.#brandError }
      : undefined;
  }

  get paletteReport(): TooltipPaletteReport | undefined {
    const source = this.host.colorScale?.length
      ? this.host.colorScale
      : this.host.palette;
    return source ? tooltipPaletteReport(source, this.#scheme) : undefined;
  }

  hostConnected(): void {
    const { host } = this;
    this.#stop.push(
      watchTheme(host.ownerDocument, () => host.requestUpdate()),
      WarUIConfig.subscribe(() => host.requestUpdate()),
    );
    const listen = (type: string, handler: () => void): void => {
      host.addEventListener(type, handler);
      this.#stop.push(() => host.removeEventListener(type, handler));
    };
    listen('pointerenter', () => this.#set('hovered', true));
    listen('pointerleave', () => this.#set('hovered', false));
    listen('focusin', () => this.#set('focused', true));
    listen('focusout', () => this.#set('focused', false));
    listen('war-show', () => this.#set('open', true));
    listen('war-hide', () => this.#set('open', false));
    if (typeof MutationObserver === 'function') {
      const observer = new MutationObserver(() => this.syncStates());
      observer.observe(host, {
        attributes: true,
        subtree: true,
        childList: true,
        attributeFilter: [
          'disabled',
          'aria-disabled',
          'aria-selected',
          'aria-pressed',
          'aria-checked',
        ],
      });
      this.#stop.push(() => observer.disconnect());
    }
    this.syncTheme();
    this.syncStates();
  }

  hostDisconnected(): void {
    for (const stop of this.#stop.splice(0)) stop();
    this.#clearSheet?.();
    this.#clearSheet = undefined;
    this.#sheet = '';
    if (this.#ownsAttribute) {
      this.host.removeAttribute('data-war-theme');
      this.#ownsAttribute = false;
    }
    this.#hovered = this.#focused = this.#open = false;
  }

  hostUpdate(): void {
    this.syncTheme();
    this.syncSheet();
  }

  hostUpdated(): void {
    this.syncPanel();
    this.syncStates();
  }

  #set(name: 'hovered' | 'focused' | 'open', value: boolean): void {
    if (name === 'hovered') this.#hovered = value;
    else if (name === 'focused') this.#focused = value;
    else this.#open = value;
    this.syncStates();
  }

  /** Writes `data-war-theme` only when the tooltip owns the theme; otherwise it stays untouched. */
  syncTheme(): void {
    const { host } = this;
    const prefersDark =
      host.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-color-scheme: dark)',
      )?.matches ?? false;
    const resolved = resolveTooltipTheme(
      host,
      host.theme,
      prefersDark,
      this.#ownsAttribute,
    );
    this.#scheme = resolved.scheme;
    if (resolved.source === 'explicit' || resolved.source === 'bridge') {
      if (host.getAttribute('data-war-theme') !== resolved.scheme)
        host.setAttribute('data-war-theme', resolved.scheme);
      this.#ownsAttribute = true;
    } else if (this.#ownsAttribute) {
      host.removeAttribute('data-war-theme');
      this.#ownsAttribute = false;
    }
  }

  /** Collects the instance tokens and writes them into one adopted style sheet; no inline styles. */
  syncSheet(): void {
    const { host } = this;
    const collected: Record<string, string> = {};
    this.#brand = undefined;
    this.#brandError = undefined;
    const brand = parseTooltipBrand(host.brand);
    if (host.brand) {
      try {
        if (!brand) throw new TypeError('Invalid brand');
        this.#brand = createTooltipTheme(brand);
        Object.assign(collected, this.#brand.tokens);
      } catch (error) {
        this.#brandError = (error as Error).message;
      }
    }
    const source = host.colorScale?.length ? host.colorScale : host.palette;
    if (source) {
      try {
        Object.assign(collected, tooltipPaletteTokens(source, this.#scheme));
      } catch {
        // an unknown palette is ignored
      }
    }
    if (typeof host.fontScale === 'number' && Number.isFinite(host.fontScale))
      Object.assign(collected, scaleFonts(host.fontScale));
    Object.assign(collected, safeTooltipTokens(host.tokens));
    this.#tokens = collected;
    const text = tokensToCss(':host', collected);
    if (text === this.#sheet || !host.shadowRoot) return;
    this.#sheet = text;
    const nonce = host.nonce || host.getAttribute('nonce') || undefined;
    try {
      this.#clearSheet = applyNonceSheet(
        host.shadowRoot,
        'war-tooltip-theme',
        text,
        nonce,
      );
    } catch {
      this.#clearSheet = applyNonceSheet(
        host.shadowRoot,
        'war-tooltip-theme',
        text,
        nonce,
        {
          forceStyleElement: true,
        },
      );
    }
  }

  /** Mirrors theme, density and style flags onto the bubble, and fixes the trigger line clamp. */
  syncPanel(): void {
    const { host } = this;
    const root = host.renderRoot as ParentNode;
    const panel = root.querySelector<HTMLElement>('[part~="tooltip"]');
    if (panel) {
      panel.setAttribute('data-scheme', this.#scheme);
      panel.toggleAttribute('data-unstyled', host.unstyled === true);
      const empty = panel.querySelector<HTMLElement>('[data-empty]');
      const header = panel.querySelector<HTMLElement>('[data-custom-header]');
      const assigned = (name: string): number =>
        panel
          .querySelector<HTMLSlotElement>(`slot[name=${name}]`)
          ?.assignedNodes({ flatten: true }).length ?? 0;
      if (header) header.hidden = assigned('header') === 0;
      if (empty) empty.hidden = assigned('empty') === 0 || !this.isEmpty();
    }
    host.toggleAttribute('data-palette', Boolean(this.paletteReport));
    const trigger = root.querySelector<HTMLElement>('[part="trigger"]');
    if (trigger) {
      if (host.pattern === 'ellipsis')
        trigger.style.setProperty(
          '--_tip-ellipsis-lines',
          String(Math.max(1, Math.min(20, Math.floor(host.lines || 1)))),
        );
      else trigger.style.removeProperty('--_tip-ellipsis-lines');
    }
  }

  /** Whether the tooltip has no content of its own (the `empty` slot then shows). */
  isEmpty(): boolean {
    const { host } = this;
    const content =
      host.renderRoot.querySelector<HTMLSlotElement>('slot[name=content]');
    return host.getState().content === '' && !content?.assignedNodes().length;
  }

  /** Text of the `header` slot and, when the tooltip is empty, of the `empty` slot. */
  slotText(): string {
    const root = this.host.renderRoot as ParentNode;
    const text = (name: string): string =>
      root
        .querySelector<HTMLSlotElement>(`slot[name=${name}]`)
        ?.assignedNodes({ flatten: true })
        .map((node) => node.textContent ?? '')
        .join(' ')
        .trim() ?? '';
    const empty = this.host.getState().content === '' ? text('empty') : '';
    return [text('header'), empty].filter(Boolean).join(' ');
  }

  /** Whether the `empty` slot has content, so an otherwise empty tooltip may still open. */
  hasEmptyContent(): boolean {
    const slot = (
      this.host.renderRoot as ParentNode
    ).querySelector<HTMLSlotElement>('slot[name=empty]');
    return (slot?.assignedNodes().length ?? 0) > 0;
  }

  /** Current states in the order of `TOOLTIP_STATES`. */
  get states(): readonly WarTooltipCssState[] {
    const { host } = this;
    const target = host.getState().target ?? host.firstElementChild;
    const active = new Set<WarTooltipCssState>();
    if (this.#open || host.getState().open) active.add('open');
    if (this.#hovered) active.add('hovered');
    if (this.#focused) active.add('focused');
    if (target?.matches?.(SELECTED)) active.add('selected');
    if (target?.matches?.(DISABLED)) active.add('disabled');
    if (host.loading) active.add('loading');
    if (this.isEmpty()) active.add('empty');
    return TOOLTIP_STATES.filter((name) => active.has(name));
  }

  /** Writes `data-state` and the custom states in one pass. */
  syncStates(): void {
    const { host } = this;
    const states = this.states;
    const text = states.join(' ');
    if (text) {
      if (host.getAttribute('data-state') !== text)
        host.setAttribute('data-state', text);
    } else host.removeAttribute('data-state');
    const set = this.#internals?.states;
    if (!set) return;
    try {
      for (const name of TOOLTIP_STATES)
        if (states.includes(name)) set.add(name);
        else set.delete(name);
    } catch {
      // custom states are not available
    }
  }

  /** All tokens in effect for this tooltip as plain CSS, with contrast data. */
  exportTokens(scope = ':root'): string {
    return exportTooltipTokens(this.#scheme, scope, {
      contrast: true,
      overrides: this.#tokens,
    });
  }
}
