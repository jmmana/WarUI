import {
  colorScale,
  contrastRatio,
  contrastReport,
  createTheme,
  definePalette,
  exportTokens,
  fontScale,
  palettes,
  paletteTokens,
  themes,
  type BrandInput,
  type BrandTheme,
  type ColorPalette,
  type ContrastCheck,
  type PaletteKind,
  type PaletteName,
} from '@warlockcode/warui-themes';
import { unsafeCSS, type CSSResult } from 'lit';

export const SLIDER_THEMES = ['light', 'dark', 'auto', 'high-contrast'] as const;
export const SLIDER_DENSITIES = [
  'default',
  'compact',
  'comfortable',
  'spacious',
] as const;

/** States reflected on `<war-slider>` via `:state()` and `data-state`. */
export const SLIDER_STATES = [
  'hovered',
  'focused',
  'selected',
  'disabled',
  'loading',
  'empty',
  'pressed',
  'dragging',
  'readonly',
  'invalid',
] as const;

/** Stable list of exposed `::part(...)` names on `<war-slider>`. */
export const SLIDER_PARTS = [
  'base',
  'header',
  'label',
  'timezone',
  'step-hint',
  'value',
  'control-row',
  'mute-button',
  'start-icon',
  'end-icon',
  'decrement-button',
  'increment-button',
  'track',
  'rail',
  'buffered',
  'buffered-range',
  'zones',
  'zone',
  'fill',
  'chapters',
  'chapter',
  'marks',
  'mark',
  'markers',
  'marker',
  'marker-label',
  'pending-marker',
  'thumb',
  'bubble',
  'tooltip',
  'empty',
  'readout',
  'ticks',
  'tick',
  'tick-label',
  'zone-labels',
  'zone-label',
  'end-labels',
  'min-label',
  'max-label',
  'histogram',
  'histogram-bar',
  'preview',
  'preview-item',
  'effect-preview',
  'stops',
  'stop',
  'rating-stops',
  'rating-stop',
  'rating-clear',
  'zoom-controls',
  'zoom-fit',
  'zoom-reset',
  'speed-presets',
  'speed-preset',
  'speed-pause',
  'speed-reset',
  'speed-preview',
  'reset-button',
  'presets',
  'preset',
  'validation-error',
  'warning',
  'warning-confirm',
  'loader',
  'loading-status',
  'error',
  'retry-button',
  'submit-status',
  'pending-status',
  'schedule-status',
  'schedule-cancel',
  'link-status',
  'keyboard-alternatives',
  'alt-min',
  'alt-decrement',
  'alt-increment',
  'alt-max',
  'alt-hold-confirm',
  'alt-tooltip',
  'keymap',
  'text-alternative',
  'print-summary',
  'debug',
  'reason',
  'popover-trigger',
  'popover-panel',
  'popover-close',
  'popover-apply',
  'compare',
  'compare-before',
  'compare-after',
  'compare-before-label',
  'compare-after-label',
  'compare-divider',
  'arc',
  'arc-rail',
  'arc-fill',
  'arc-readout',
] as const;

export type WarSliderTheme = (typeof SLIDER_THEMES)[number];
export type WarSliderResolvedTheme = Exclude<WarSliderTheme, 'auto'>;
export type WarSliderState = (typeof SLIDER_STATES)[number];
export type WarSliderPart = (typeof SLIDER_PARTS)[number];

/** Documented `--war-slider-*` design token entry. */
export interface WarSliderToken {
  name: string;
  category:
    | 'colour'
    | 'spacing'
    | 'radius'
    | 'border'
    | 'typography'
    | 'elevation';
  default: string;
  description: string;
}

/** Complete token contract for `<war-slider>`. */
export const SLIDER_TOKENS: readonly WarSliderToken[] = [
  {
    name: '--war-slider-track-color',
    category: 'colour',
    default: 'var(--war-color-border)',
    description: 'Background colour of the track rail.',
  },
  {
    name: '--war-slider-track-hover-color',
    category: 'colour',
    default: 'var(--war-color-border)',
    description: 'Background colour of the track rail on hover.',
  },
  {
    name: '--war-slider-fill-color',
    category: 'colour',
    default: 'var(--war-color-primary)',
    description: 'Background colour of the active fill bar.',
  },
  {
    name: '--war-slider-fill-gradient',
    category: 'colour',
    default: '',
    description: 'Optional gradient override for the active fill bar.',
  },
  {
    name: '--war-slider-fill-hover-color',
    category: 'colour',
    default: 'var(--war-color-primary)',
    description: 'Active fill colour while hovered.',
  },
  {
    name: '--war-slider-fill-active-color',
    category: 'colour',
    default: 'var(--war-color-primary)',
    description: 'Active fill colour while pressed or dragging.',
  },
  {
    name: '--war-slider-thumb-color',
    category: 'colour',
    default: 'var(--war-color-surface)',
    description: 'Fill colour of the thumb.',
  },
  {
    name: '--war-slider-thumb-border',
    category: 'colour',
    default: 'var(--war-color-primary)',
    description: 'Border colour of the thumb.',
  },
  {
    name: '--war-slider-focus-ring',
    category: 'colour',
    default: 'var(--war-color-focus-ring)',
    description: 'Focus ring colour when focused via keyboard.',
  },
  {
    name: '--war-slider-hover-ring',
    category: 'colour',
    default: 'color-mix(in srgb, var(--war-color-focus-ring) 20%, transparent)',
    description: 'Halo colour around the thumb on hover or press.',
  },
  {
    name: '--war-slider-bubble-bg',
    category: 'colour',
    default: 'var(--war-color-surface)',
    description: 'Background colour of the floating value tooltip bubble.',
  },
  {
    name: '--war-slider-bubble-text',
    category: 'colour',
    default: 'var(--war-color-on-surface)',
    description: 'Text colour of the floating value tooltip bubble.',
  },
  {
    name: '--war-slider-bubble-border',
    category: 'colour',
    default: 'var(--war-color-border)',
    description: 'Border colour of the floating value tooltip bubble.',
  },
  {
    name: '--war-slider-mark-color',
    category: 'colour',
    default: 'var(--war-color-neutral)',
    description: 'Tick and mark colour along the track.',
  },
  {
    name: '--war-slider-track-tint',
    category: 'colour',
    default: 'var(--war-color-primary)',
    description: 'Tint colour for the opacity track preset.',
  },
  {
    name: '--war-slider-label-color',
    category: 'colour',
    default: 'var(--war-color-on-surface)',
    description: 'Text colour of the slider label.',
  },
  {
    name: '--war-slider-value-color',
    category: 'colour',
    default: 'var(--war-color-secondary)',
    description: 'Text colour of the value readout.',
  },
  {
    name: '--war-slider-track-size',
    category: 'spacing',
    default: 'var(--war-space-sm)',
    description: 'Thickness of the track rail.',
  },
  {
    name: '--war-slider-thumb-size',
    category: 'spacing',
    default: 'var(--war-indicator-size-md)',
    description: 'Diameter of the slider thumb.',
  },
  {
    name: '--war-slider-gap',
    category: 'spacing',
    default: 'var(--war-space-xs)',
    description: 'Vertical gap between header, track, and auxiliary rows.',
  },
  {
    name: '--war-slider-padding-inline',
    category: 'spacing',
    default: '0',
    description: 'Inline padding of the slider base container.',
  },
  {
    name: '--war-slider-vertical-size',
    category: 'spacing',
    default: '180px',
    description: 'Block size of a vertical slider.',
  },
  {
    name: '--war-slider-arc-size',
    category: 'spacing',
    default: '160px',
    description: 'Diameter of an arc or circular slider.',
  },
  {
    name: '--war-slider-track-radius',
    category: 'radius',
    default: 'var(--war-radius-full)',
    description: 'Corner radius of the track rail and fill.',
  },
  {
    name: '--war-slider-thumb-radius',
    category: 'radius',
    default: 'var(--war-radius-full)',
    description: 'Corner radius of the circular thumb.',
  },
  {
    name: '--war-slider-bubble-radius',
    category: 'radius',
    default: 'var(--war-radius-sm)',
    description: 'Corner radius of the floating tooltip bubble.',
  },
  {
    name: '--war-slider-track-border',
    category: 'border',
    default: 'none',
    description: 'Optional border shorthand around the track rail.',
  },
  {
    name: '--war-slider-border-width',
    category: 'border',
    default: 'var(--war-border-width)',
    description: 'Base border width for slider panels, buttons, and tooltips.',
  },
  {
    name: '--war-slider-thumb-border-width',
    category: 'border',
    default: 'calc(var(--war-border-width) * 2)',
    description: 'Border thickness of the slider thumb.',
  },
  {
    name: '--war-slider-font-family',
    category: 'typography',
    default: 'var(--war-font-family)',
    description: 'Font family used throughout the slider.',
  },
  {
    name: '--war-slider-font-size',
    category: 'typography',
    default: 'var(--war-font-size-sm)',
    description: 'Base font size for slider header and controls.',
  },
  {
    name: '--war-slider-label-font-weight',
    category: 'typography',
    default: 'var(--war-font-weight-semibold)',
    description: 'Font weight of the slider label.',
  },
  {
    name: '--war-slider-value-font-size',
    category: 'typography',
    default: 'var(--war-font-size-sm)',
    description: 'Font size of the value text.',
  },
  {
    name: '--war-slider-numeric',
    category: 'typography',
    default: 'tabular-nums',
    description: 'Numeric glyph style (`font-variant-numeric`).',
  },
  {
    name: '--war-slider-thumb-shadow',
    category: 'elevation',
    default: 'var(--war-elevation-none)',
    description: 'Resting elevation shadow on the slider thumb.',
  },
  {
    name: '--war-slider-bubble-shadow',
    category: 'elevation',
    default: 'var(--war-elevation-sm)',
    description: 'Elevation shadow on the floating value bubble.',
  },
  {
    name: '--war-slider-popover-shadow',
    category: 'elevation',
    default: 'var(--war-elevation-md)',
    description: 'Elevation shadow on the floating popover dialog.',
  },
] as const;

export const sliderTokens = SLIDER_TOKENS;

export type WarSliderBrandInput = BrandInput;
export type WarSliderBrandTheme = BrandTheme;
export type WarSliderContrastCheck = ContrastCheck;
export type WarSliderColorPalette = ColorPalette;
export type WarSliderPaletteKind = PaletteKind;
export type WarSliderPaletteName = PaletteName;

export const sliderPalettes = palettes;

/** Returns `count` colours from a built-in or custom palette. */
export const sliderColorScale = colorScale;

/** Validates and defines a custom sequential, diverging, or categorical palette. */
export const defineSliderPalette = definePalette;

/** Returns `--war-palette-N` CSS custom properties for a palette scale. */
export const sliderPaletteTokens = paletteTokens;

/** Scales `--war-font-size-*` tokens proportionally while preserving `rem` units. */
export const sliderFontScale = fontScale;

/** Checks whether a CSS custom property name is safe and well-formed. */
export function isValidSliderTokenName(name: string): boolean {
  return /^--[a-zA-Z0-9_-]+$/.test(name.trim());
}

/** Checks whether a CSS custom property value is free of rule injection syntax. */
export function isValidSliderTokenValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/[;{}]/.test(trimmed)) return false;
  if (/javascript:|expression\s*\(/i.test(trimmed)) return false;
  return true;
}

/** Picks a high-contrast foreground colour against `background` from the theme surface/text pair. */
export function pickReadableOnColor(
  background: string,
  theme: WarSliderResolvedTheme = 'light',
): string {
  const onSurface = themes[theme]['on-surface'];
  const surface = themes[theme].surface;
  const a = contrastRatio(background, onSurface) ?? 0;
  const b = contrastRatio(background, surface) ?? 0;
  return a >= b ? onSurface : surface;
}

/**
 * Creates a complete brand theme with contrast checks and slider-specific token
 * aliases (`--war-slider-fill-color`, `--war-slider-thumb-border`, etc.).
 */
export function createSliderTheme(
  brand: WarSliderBrandInput,
): WarSliderBrandTheme {
  const base = createTheme(brand);
  const tokens: Record<string, string> = {
    ...base.tokens,
    '--war-slider-fill-color': base.tokens['--war-color-primary'] ?? '',
    '--war-slider-thumb-border': base.tokens['--war-color-primary'] ?? '',
    '--war-slider-focus-ring': base.tokens['--war-color-focus-ring'] ?? '',
  };
  if (base.tokens['--war-radius-md']) {
    tokens['--war-slider-track-radius'] = base.tokens['--war-radius-md'];
    tokens['--war-slider-bubble-radius'] = base.tokens['--war-radius-md'];
  }
  return {
    tokens,
    contrast: base.contrast,
    ok: base.ok,
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]="'>*-]+$/.test(scope)) {
        throw new TypeError(`Invalid scope selector: ${scope}`);
      }
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}

export interface WarSliderExportOptions {
  /** Include `--war-slider-*` component tokens (default `true`). */
  components?: boolean;
  /** Prepend a contrast audit comment (default `true`). */
  contrast?: boolean;
  /** Optional extra instance/brand tokens to append. */
  extraTokens?: Readonly<Record<string, string>>;
  /** Optional extra contrast check rows to append to the report. */
  extraContrast?: readonly WarSliderContrastCheck[];
}

/**
 * Exports all base WarUI theme tokens and `--war-slider-*` component tokens
 * as plain CSS text with an optional contrast audit header.
 */
export function exportSliderTokens(
  theme: WarSliderResolvedTheme = 'light',
  scope = ':root',
  options: WarSliderExportOptions = {},
): string {
  const includeComponents = options.components !== false;
  const includeContrast = options.contrast !== false;
  const baseCss = exportTokens(theme, scope, {
    components: false,
    contrast: false,
  });

  const extraLines: string[] = [];
  if (includeComponents) {
    for (const token of SLIDER_TOKENS) {
      if (token.default) {
        extraLines.push(`  ${token.name}: ${token.default};`);
      }
    }
  }
  if (options.extraTokens) {
    for (const [name, value] of Object.entries(options.extraTokens)) {
      if (isValidSliderTokenName(name) && isValidSliderTokenValue(value)) {
        extraLines.push(`  ${name}: ${value};`);
      }
    }
  }

  let body = baseCss;
  if (extraLines.length > 0) {
    const closingIdx = body.lastIndexOf('}');
    if (closingIdx !== -1) {
      body = `${body.slice(0, closingIdx)}${extraLines.join('\n')}\n}\n`;
    }
  }

  if (!includeContrast) return body;
  const baseReport = contrastReport(theme).map(
    (row) =>
      ` * ${row.name}: ${row.ratio.toFixed(2)}:1 (needs ${row.required}:1) ${row.pass ? 'pass' : 'FAIL'}`,
  );
  const extraReport = (options.extraContrast ?? []).map(
    (row) =>
      ` * ${row.name}: ${row.ratio.toFixed(2)}:1 (needs ${row.required}:1) ${row.pass ? 'pass' : 'FAIL'}`,
  );
  return `/* Contrast of the ${theme} theme\n${[...baseReport, ...extraReport].join('\n')}\n */\n${body}`;
}

function parentOf(node: Node): Node | null {
  const root = node as Partial<ShadowRoot>;
  return node.parentNode ?? root.host ?? null;
}

/** Walks ancestors of `host`, crossing shadow roots, and returns the first match. */
function nearestAncestor<T>(
  host: Element,
  read: (element: Element) => T | undefined,
): T | undefined {
  for (let node = parentOf(host); node; node = parentOf(node)) {
    if (node.nodeType !== 1) continue;
    const found = read(node as Element);
    if (found !== undefined) return found;
  }
  return undefined;
}

function parseThemeAttr(value: string | null): WarSliderResolvedTheme | undefined {
  return value === 'light' || value === 'dark' || value === 'high-contrast'
    ? value
    : undefined;
}

/**
 * Resolves the active theme for `<war-slider>`. Explicit `theme` wins; `auto`
 * walks ancestors (crossing shadow boundaries) for `data-war-theme` or
 * `data-theme`, then falls back to system `prefers-color-scheme`.
 */
export function resolveSliderTheme(
  host: Element,
  theme: WarSliderTheme,
  prefersDark: boolean,
): WarSliderResolvedTheme {
  if (theme !== 'auto') return theme;
  const region = nearestAncestor(host, (element) => {
    return (
      parseThemeAttr(element.getAttribute('data-war-theme')) ??
      parseThemeAttr(element.getAttribute('data-theme'))
    );
  });
  return region ?? (prefersDark ? 'dark' : 'light');
}

/** Resolves inherited density from the nearest `data-war-density` / `data-density` ancestor. */
export function inheritedSliderDensity(
  host: Element,
): 'compact' | 'comfortable' | 'spacious' | undefined {
  const map: Record<string, 'compact' | 'comfortable' | 'spacious'> = {
    compact: 'compact',
    normal: 'comfortable',
    comfortable: 'comfortable',
    spacious: 'spacious',
  };
  return nearestAncestor(host, (element) => {
    const value =
      element.getAttribute('data-war-density') ??
      element.getAttribute('data-density');
    return value !== null ? map[value] : undefined;
  });
}

export interface WarSliderThemeProviderOptions {
  /** Theme scope to apply (`light | dark | high-contrast | auto`). */
  theme?: WarSliderTheme;
  /** Optional brand configuration applied on the scope. */
  brand?: WarSliderBrandInput;
  /** Optional custom token overrides. */
  tokens?: Readonly<Record<string, string>>;
  /** Optional density scope (`compact | comfortable | spacious`). */
  density?: 'compact' | 'comfortable' | 'spacious';
  /** Target container element; if omitted, a `<div>` is created via `document`. */
  element?: HTMLElement;
}

/**
 * Scoped theme controller that applies ONLY changed tokens onto a region element
 * without global side effects, and propagates active theme tokens to portalled
 * elements anchored outside the region.
 */
export class WarSliderThemeProvider {
  readonly element: HTMLElement;
  private options: WarSliderThemeProviderOptions;
  private appliedTokens = new Map<string, string>();
  private portals = new Set<HTMLElement>();
  private portalTokens = new Map<HTMLElement, Map<string, string>>();

  constructor(options: WarSliderThemeProviderOptions = {}, doc?: Document) {
    const ownerDoc =
      options.element?.ownerDocument ?? doc ?? globalThis.document;
    this.element = options.element ?? ownerDoc.createElement('div');
    this.options = { ...options };
    this.apply();
  }

  /** Updates provider options and writes only changed tokens to the DOM. */
  update(next: Partial<WarSliderThemeProviderOptions>): void {
    this.options = { ...this.options, ...next };
    this.apply();
  }

  /** Returns the active token diff currently written on the scoped element. */
  getAppliedTokens(): Readonly<Record<string, string>> {
    return Object.fromEntries(this.appliedTokens.entries());
  }

  /** Attaches a portalled/teleported element so it inherits the provider's theme and tokens. */
  attachPortal(portal: HTMLElement): () => void {
    this.portals.add(portal);
    this.syncTarget(portal, this.computeTargetState());
    return () => {
      this.detachPortal(portal);
    };
  }

  /** Removes provider-managed attributes and tokens from a portalled element. */
  detachPortal(portal: HTMLElement): void {
    this.portals.delete(portal);
    const prev = this.portalTokens.get(portal);
    if (prev) {
      for (const name of prev.keys()) {
        portal.style.removeProperty(name);
      }
      this.portalTokens.delete(portal);
    }
    portal.removeAttribute('data-war-theme');
    portal.removeAttribute('data-theme');
    portal.removeAttribute('data-war-density');
  }

  /** Cleans up all applied tokens and attributes on the scope and portals. */
  dispose(): void {
    for (const portal of [...this.portals]) {
      this.detachPortal(portal);
    }
    for (const name of this.appliedTokens.keys()) {
      this.element.style.removeProperty(name);
    }
    this.appliedTokens.clear();
    this.element.removeAttribute('data-war-theme');
    this.element.removeAttribute('data-theme');
    this.element.removeAttribute('data-war-density');
  }

  private computeTargetState(): {
    theme: WarSliderTheme;
    density: 'compact' | 'comfortable' | 'spacious' | undefined;
    tokens: Record<string, string>;
  } {
    const theme = this.options.theme ?? 'auto';
    const nextTokens: Record<string, string> = {};

    if (theme !== 'auto') {
      const targetColors = themes[theme];
      const baseColors = themes.light;
      for (const [key, value] of Object.entries(targetColors)) {
        if (
          value !== (baseColors as Record<string, string>)[key] ||
          theme !== 'light'
        ) {
          nextTokens[`--war-color-${key}`] = value;
        }
      }
    }

    if (this.options.brand) {
      const built = createSliderTheme(this.options.brand);
      for (const [name, value] of Object.entries(built.tokens)) {
        nextTokens[name] = value;
      }
    }

    if (this.options.tokens) {
      for (const [name, value] of Object.entries(this.options.tokens)) {
        if (isValidSliderTokenName(name) && isValidSliderTokenValue(value)) {
          nextTokens[name] = value.trim();
        }
      }
    }

    return { theme, density: this.options.density, tokens: nextTokens };
  }

  private syncTarget(
    target: HTMLElement,
    state: ReturnType<WarSliderThemeProvider['computeTargetState']>,
  ): void {
    const map =
      target === this.element
        ? this.appliedTokens
        : (this.portalTokens.get(target) ??
          (() => {
            const m = new Map<string, string>();
            this.portalTokens.set(target, m);
            return m;
          })());

    if (state.theme !== 'auto') {
      if (target.getAttribute('data-war-theme') !== state.theme) {
        target.setAttribute('data-war-theme', state.theme);
      }
      if (target.getAttribute('data-theme') !== state.theme) {
        target.setAttribute('data-theme', state.theme);
      }
    } else {
      target.removeAttribute('data-war-theme');
      target.removeAttribute('data-theme');
    }

    if (state.density) {
      if (target.getAttribute('data-war-density') !== state.density) {
        target.setAttribute('data-war-density', state.density);
      }
    } else {
      target.removeAttribute('data-war-density');
    }

    for (const oldName of [...map.keys()]) {
      if (!(oldName in state.tokens)) {
        target.style.removeProperty(oldName);
        map.delete(oldName);
      }
    }
    for (const [name, value] of Object.entries(state.tokens)) {
      if (map.get(name) !== value) {
        target.style.setProperty(name, value);
        map.set(name, value);
      }
    }
  }

  private apply(): void {
    const state = this.computeTargetState();
    this.syncTarget(this.element, state);
    for (const portal of this.portals) {
      this.syncTarget(portal, state);
    }
  }
}

/** Factory helper for creating a `WarSliderThemeProvider`. */
export function createSliderThemeProvider(
  options: WarSliderThemeProviderOptions = {},
  doc?: Document,
): WarSliderThemeProvider {
  return new WarSliderThemeProvider(options, doc);
}

function themeCssBlock(
  palette: Record<string, string>,
  asThemeVars: boolean,
): string {
  const keys = [
    'surface',
    'on-surface',
    'primary',
    'on-primary',
    'secondary',
    'danger',
    'warning',
    'success',
    'info',
    'border',
    'border-subtle',
    'focus-ring',
    'disabled',
    'on-disabled',
  ] as const;
  return keys
    .map((key) => {
      const val = palette[key] ?? '';
      return asThemeVars
        ? `--war-color-${key}: ${val}; --_theme-${key}: ${val};`
        : `--_theme-${key}: ${val};`;
    })
    .join(' ');
}

/**
 * Generates fallback CSS theme rules from `@warlockcode/warui-themes` without
 * embedding colour literals directly in component source.
 */
export function buildSliderThemeStyles(): CSSResult {
  const lightFallback = themeCssBlock(themes.light, false);
  const darkFallback = themeCssBlock(themes.dark, false);
  const hcFallback = themeCssBlock(themes['high-contrast'], false);
  const lightHost = themeCssBlock(themes.light, true);
  const darkHost = themeCssBlock(themes.dark, true);
  const hcHost = themeCssBlock(themes['high-contrast'], true);

  return unsafeCSS(`
    :host {
      ${lightFallback}
    }
    @media (prefers-color-scheme: dark) {
      :host(:not([data-war-theme='light']):not([data-war-theme='high-contrast']):not([data-theme='light']):not([data-theme='high-contrast'])) {
        ${darkFallback}
      }
    }
    :host([data-war-theme='light']),
    :host([data-theme='light']) {
      ${lightHost}
    }
    :host([data-war-theme='dark']),
    :host([data-theme='dark']) {
      ${darkHost}
    }
    :host([data-war-theme='high-contrast']),
    :host([data-theme='high-contrast']) {
      ${hcHost}
    }
    .base[data-theme='light'] {
      ${lightFallback}
    }
    .base[data-theme='dark'] {
      ${darkFallback}
    }
    .base[data-theme='high-contrast'] {
      ${hcFallback}
    }
  `);
}
