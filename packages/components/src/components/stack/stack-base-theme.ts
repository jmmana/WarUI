import type { ResolvedTheme } from './stack-types.js';
import { normalizeTheme, type WarStackDensity, normalizeDensity, normalizeGap, pickResponsive, parseResponsive, gapCss, DENSITY_GAP, normalizePadding, paddingCss, DENSITY_PADDING, normalizeRounded, radiusCss } from './stack-geometry.js';
import { DEFAULT_DENSITY } from './stack-shared.js';
import { getStackHost } from './stack-host.js';
import { WarStackBaseDividers } from './stack-base-dividers.js';

/** Theme, density, gap, padding and radius resolution of the stack. */
export abstract class WarStackBaseTheme extends WarStackBaseDividers {
  /** Ancestors in the flattened tree, nearest first; crosses shadow roots. @exception default-path */
  private ancestorElements(): Element[] {
    const found: Element[] = [];
    let current: Node | null = this.parentNode;
    while (current) {
      const next: Node | null =
        current.nodeType === 11 ? (current as ShadowRoot).host : current;
      if (next?.nodeType === 1) found.push(next as Element);
      current = next?.parentNode ?? null;
    }
    return found;
  }
  /** Theme of the nearest `[data-theme]` or `.dark` ancestor; `undefined` when there is none or it says `auto`. @exception default-path */
  private scopedTheme(): ResolvedTheme | undefined {
    for (const element of this.ancestorElements()) {
      const attr = element.getAttribute('data-theme')?.trim().toLowerCase();
      if (attr === 'auto') return undefined;
      if (attr === 'light' || attr === 'dark' || attr === 'high-contrast')
        return attr;
      if (element.classList.contains('high-contrast')) return 'high-contrast';
      if (element.classList.contains('dark')) return 'dark';
      if (element.classList.contains('light')) return 'light';
    }
    return undefined;
  }
  /** Theme in effect: own explicit theme, else the nearest ancestor theme, else `prefers-color-scheme`. */
  getTheme(): ResolvedTheme {
    const own = normalizeTheme(this.theme) ?? 'auto';
    if (own !== 'auto') return own;
    const scoped = this.scopedTheme();
    if (scoped) return scoped;
    const view = this.ownerDocument.defaultView;
    return view?.matchMedia?.('(prefers-color-scheme: dark)')?.matches
      ? 'dark'
      : 'light';
  }
  /** Density in effect: own `density`, else the nearest provider or `data-war-density` ancestor, else `comfortable`. @exception default-path */
  getDensity(): WarStackDensity {
    const own = normalizeDensity(this.density);
    if (own) return own;
    for (const element of this.ancestorElements()) {
      const fromAttr =
        element.getAttribute('data-war-density') ??
        (element.localName.endsWith('config-provider')
          ? ((element as { density?: unknown }).density ??
            element.getAttribute('density'))
          : null);
      const found = normalizeDensity(fromAttr);
      if (found) return found;
    }
    return DEFAULT_DENSITY;
  }
  /** Sync theme attributes, run by the default mount. @exception default-path */
  private syncThemeAttributes(): void {
    const own = normalizeTheme(this.theme) ?? 'auto';
    const scoped = own === 'auto' ? this.scopedTheme() : undefined;
    const effective = own !== 'auto' ? own : (scoped ?? 'auto');
    if (this.getAttribute('data-war-theme') !== effective)
      this.setAttribute('data-war-theme', effective);
    if (scoped) {
      if (this.getAttribute('data-war-scope') !== scoped)
        this.setAttribute('data-war-scope', scoped);
    } else this.removeAttribute('data-war-scope');
  }
  /** True when `gap` (or a responsive gap) is valid, so it beats the density default and `--war-stac-gap`. @exception default-path */
  private hasOwnGap(): boolean {
    const host = getStackHost(this);
    return (
      normalizeGap(host.preset<string | number | null>('gap', this.gap)) !==
        undefined ||
      pickResponsive(
        parseResponsive(this.responsiveGap),
        host.effectiveWidth(),
        normalizeGap,
        host.getBreakpoints(),
      ) !== undefined
    );
  }
  /** CSS value of a gap: an explicit one as is, otherwise `--war-stac-gap` over the density default. @exception default-path */
  private gapValue(gap: string, explicit: boolean): string {
    return explicit
      ? gapCss(gap)
      : `var(--war-stac-gap, ${gapCss(DENSITY_GAP[this.getDensity()])})`;
  }
  /** True while the stack paints a box (surface or border) and is not unstyled. @exception default-path */
  private get boxed(): boolean {
    return (this.surface === true || this.bordered === true) && !this.unstyled;
  }
  /** CSS for one padding axis: the explicit prop, else the token chain over the density default. @exception default-path */
  private paddingValue(axis: 'inline' | 'block'): string {
    const own = normalizePadding(
      axis === 'inline' ? this.paddingInline : this.paddingBlock,
    );
    if (own !== undefined) return paddingCss(own);
    const all = normalizePadding(this.padding);
    if (all !== undefined) return paddingCss(all);
    const base = this.boxed
      ? paddingCss(DENSITY_PADDING[this.getDensity()])
      : '0';
    return `var(--war-stac-padding-${axis}, var(--war-stac-padding, ${base}))`;
  }
  /** Radius value, run by the default mount. @exception default-path */
  private radiusValue(): string {
    const rounded = normalizeRounded(this.rounded);
    return rounded ? radiusCss(rounded) : 'var(--war-stac-radius, 0)';
  }
  /** Has slotted, run by the default mount. @exception default-path */
  private hasSlotted(name: string): boolean {
    return Array.from(this.children).some(
      (child) => child.getAttribute('slot') === name,
    );
  }
}
