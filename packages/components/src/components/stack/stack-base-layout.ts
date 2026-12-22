import { type WarStackAxis, pickResponsive, parseResponsive, normalizeAxis, normalizeGap, DENSITY_GAP, type WarStackAlign, normalizeAlign, type WarStackJustify, normalizeJustify, type WarStackAlignContent, normalizeAlignContent, type WarStackBreakpoints, resolveBreakpoints, normalizeBoolean } from './stack-geometry.js';
import { DEFAULT_GAP } from './stack-shared.js';
import { getStackHost } from './stack-host.js';
import { WarStackBaseLocale } from './stack-base-locale.js';

/** Resolved axis, gap, alignment and wrap of the stack. */
export abstract class WarStackBaseLayout extends WarStackBaseLocale {
  /** Resolved axis after the responsive map and the fallback to `column`. Maps to the issue's `getDirection()`. @exception default-path */
  getAxis(): WarStackAxis {
    const host = getStackHost(this);
    const width = this.effectiveWidth();
    return (
      pickResponsive(
        parseResponsive(this.responsiveAxis),
        width,
        normalizeAxis,
        this.getBreakpoints(),
      ) ??
      normalizeAxis(host.preset('axis', this.axis)) ??
      'column'
    );
  }
  /** Resolved gap: a preset name or a CSS length. @exception default-path */
  getGap(): string {
    const host = getStackHost(this);
    const width = this.effectiveWidth();
    return (
      pickResponsive(
        parseResponsive(this.responsiveGap),
        width,
        normalizeGap,
        this.getBreakpoints(),
      ) ??
      normalizeGap(host.preset<string | number | null>('gap', this.gap)) ??
      DENSITY_GAP[this.getDensity()] ??
      DEFAULT_GAP
    );
  }
  /** Resolved row and column gaps, after the `rowGap` and `columnGap` overrides. @exception default-path */
  getGaps(): { row: string; column: string } {
    const gap = this.getGap();
    return {
      row: normalizeGap(this.rowGap) ?? gap,
      column: normalizeGap(this.columnGap) ?? gap,
    };
  }
  /** Resolved cross-axis alignment: `center` wins, then `responsiveAlign`, then `align`, then `stretch`. @exception default-path */
  getAlign(): WarStackAlign {
    const host = getStackHost(this);
    if (this.center === true) return 'center';
    return (
      pickResponsive(
        parseResponsive(this.responsiveAlign),
        this.effectiveWidth(),
        normalizeAlign,
        this.getBreakpoints(),
      ) ??
      normalizeAlign(host.preset('align', this.align)) ??
      'stretch'
    );
  }
  /** Resolved main-axis justification: `center` wins, then `responsiveJustify`, then `justify`, then `start`. @exception default-path */
  getJustify(): WarStackJustify {
    const host = getStackHost(this);
    if (this.center === true) return 'center';
    return (
      pickResponsive(
        parseResponsive(this.responsiveJustify),
        this.effectiveWidth(),
        normalizeJustify,
        this.getBreakpoints(),
      ) ??
      normalizeJustify(host.preset('justify', this.justify)) ??
      'start'
    );
  }
  /** Resolved distribution of wrapped lines. @exception default-path */
  getAlignContent(): WarStackAlignContent {
    return normalizeAlignContent(this.alignContent) ?? 'stretch';
  }
  /** Effective width, run by the default mount. @exception default-path */
  private effectiveWidth(): number {
    const host = getStackHost(this);
    const forced = Number(this.viewportWidth);
    return this.viewportWidth !== null &&
      this.viewportWidth !== undefined &&
      Number.isFinite(forced)
      ? forced
      : this.responsiveBasis === 'container' && host.containerWidth !== null
        ? host.containerWidth
        : host.windowWidth;
  }
  /** Resolved pixel thresholds of the responsive keys, after `breakpoints`. @exception default-path */
  getBreakpoints(): WarStackBreakpoints {
    return resolveBreakpoints(this.breakpoints);
  }
  /** Resolved `wrap`: `responsiveWrap` for the current width, else `wrap`. @exception default-path */
  getWrap(): boolean {
    const raw = this.responsiveWrap;
    const map =
      typeof raw === 'boolean' ||
      (typeof raw === 'string' && normalizeBoolean(raw) !== undefined)
        ? { base: String(raw) }
        : raw;
    return (
      pickResponsive(
        parseResponsive(map),
        this.effectiveWidth(),
        normalizeBoolean,
        this.getBreakpoints(),
      ) ?? this.wrap === true
    );
  }
}
