import { themes } from '@warlockcode/warui-themes';
import type { CSSResult } from 'lit';
import { buildThemeFallbackStyles } from '../../base/theme-scope.js';
import type { WarSliderTheme } from './slider-theme-parts.js';
import { type WarSliderBrandInput, createSliderTheme, isValidSliderTokenName, isValidSliderTokenValue } from './slider-theme-api.js';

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


/**
 * Generates fallback CSS theme rules from `@warlockcode/warui-themes` without
 * embedding colour literals directly in component source.
 */
export function buildSliderThemeStyles(): CSSResult {
  return buildThemeFallbackStyles();
}
