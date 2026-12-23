import type { TreeIconSource, TreeIntlProps } from './tree-intl-types.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { type TemplateResult, nothing, html } from 'lit';

/** State, scrolling and logical direction helpers of the intl controller. */
export abstract class TreeIntlBase {
  protected readonly missing = new Set<string>();

  protected pointerQuery: MediaQueryList | undefined;

  protected lastDensity: string | undefined;

  protected topRow: { index: number; height: number } | undefined;

  protected memo = new Map<string, { row: unknown; sig: string; out: unknown }>();

  protected sheets:
    { full: CSSStyleSheet[]; structural: CSSStyleSheet[] } | undefined;

  protected appliedClasses = new WeakMap<Element, string[]>();

  protected appliedClassNames = false;

  protected registry = new Map<string, TreeIconSource>();

  protected warnedIcons = new Set<string>();

  protected schemeQuery: MediaQueryList | undefined;

  protected lastScheme: string | undefined;

  protected appliedTokens = new Set<string>();

  protected lastLocale: string | undefined;

  protected lastDirection: 'ltr' | 'rtl' | undefined;

  protected keepScroll: number | undefined;


  constructor(protected readonly grid: WarTreeGrid) {}


  protected get g(): WarTreeGrid & TreeIntlProps {
    return this.grid;
  }


  protected scroller(): HTMLElement | null {
    return (
      this.grid.shadowRoot?.querySelector<HTMLElement>('.scroller') ?? null
    );
  }


  /** Horizontal scroll distance from the inline start, in either direction. */
  logicalScroll(): number {
    return Math.abs(this.scroller()?.scrollLeft ?? 0);
  }

  /** Scrolls to a distance from the inline start, in either direction. */
  setLogicalScroll(distance: number): void {
    const el = this.scroller();
    if (el) el.scrollLeft = this.grid.colsUi.rtl ? -distance : distance;
  }


  /** Indent levels drawn for a row; deeper rows share the capped indent. */
  indentLevel(level: number): number {
    const cap = this.g.maxIndentLevel ?? 20;
    return Math.min(level, cap);
  }

  /** The level badge of rows deeper than the indent cap. */
  levelBadge(level: number): TemplateResult | typeof nothing {
    const cap = this.g.maxIndentLevel ?? 20;
    return level > cap
      ? html`<span class="lvl-badge" part="level-badge" aria-hidden="true"
          >${level + 1}</span
        >`
      : nothing;
  }


  /** The `dir` of a cell's content: a forced column direction, or auto-isolation. */
  contentDir(def: {
    textDirection?: 'auto' | 'ltr' | 'rtl';
  }): string | undefined {
    if (def.textDirection) return def.textDirection;
    return this.g.bidiIsolation === false ? undefined : 'auto';
  }


  /** The keys that expand, collapse and move to the parent or first child. */
  keyMap(): Record<'expand' | 'collapse' | 'parent' | 'child', string> {
    const rtl = this.grid.a11y.isRtl();
    return {
      expand: rtl ? 'ArrowLeft' : 'ArrowRight',
      collapse: rtl ? 'ArrowRight' : 'ArrowLeft',
      parent: rtl ? 'ArrowRight' : 'ArrowLeft',
      child: rtl ? 'ArrowLeft' : 'ArrowRight',
    };
  }


  /** Tokens of a depth; levels past the defined ones reuse the last level. */
  levelTokenSet(level: number): Record<string, string> {
    const map = this.g.levelTokens;
    if (!map) return {};
    const keys = Object.keys(map)
      .map(Number)
      .sort((a, b) => a - b);
    const hit = [...keys].reverse().find((k) => k <= level);
    return hit === undefined ? {} : (map[hit] ?? {});
  }
}
