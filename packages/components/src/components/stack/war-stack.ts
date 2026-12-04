import { css, html, nothing, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import {
  detectDirection,
  resolveDirection,
  resolveLocale,
} from '@warlockcode/warui-core';
import { devWarn } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { defineWarElement } from '../../base/registration.js';
import {
  formatStackCount,
  registerStackLocale,
  resolveStackStrings,
  stackCountText,
  subscribeStackLocales,
  type WarStackI18n,
  type WarStackStrings,
} from './stack-i18n.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr } from '../../base/variants.js';
import {
  EQUALIZE_MODES,
  OVERFLOWS,
  alignCss,
  gapCss,
  isEmptyItem,
  normalizeAlign,
  normalizeAlignContent,
  normalizeJustify,
  normalizeAxis,
  normalizeBoolean,
  normalizeGap,
  normalizeLength,
  normalizeRatio,
  parseResponsive,
  pickResponsive,
  resolveBreakpoints,
  type WarStackAlign,
  type WarStackAlignContent,
  type WarStackAxis,
  type WarStackBreakpoints,
  type WarStackEqualize,
  type WarStackJustify,
  type WarStackOverflow,
} from './stack-geometry.js';

const DEFAULT_GAP = 'md';
const ROLES = ['group', 'list', 'region'] as const;
const FOCUSABLE =
  'a[href],button,input,select,textarea,summary,[tabindex],[contenteditable="true"]';
const TEXT_ENTRY = 'input,textarea,select,[contenteditable="true"]';

const trueByDefault = {
  fromAttribute: (value: string | null): boolean =>
    value === null || value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string => String(value),
};

/** Detail of `war-items-change`. */
export interface WarStackItemsChangeDetail {
  count: number;
  previousCount: number;
}

const flag = {
  fromAttribute: (value: string | null): boolean =>
    value !== null && value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string | null => (value ? '' : null),
};

/**
 * Flex stack that lays out its children along one axis with consistent gaps.
 *
 * The issue calls the axis `direction`; WarElement already uses `direction`
 * for the text direction, so the axis is `axis` (attribute `axis`) and the
 * inspection helper `getDirection()` is `getAxis()`.
 *
 * Accessibility: the stack adds no role, no tab stop and no text. Every
 * `*-reverse` axis and `wrap-reverse` only change the visual order; the DOM
 * order, and with it the reading and Tab order, never changes. Keep the
 * source order meaningful and avoid reversing interactive content, because
 * focus then moves against the visual order (WCAG 2.4.3, 1.3.2).
 *
 * A child can override the cross-axis alignment with the attribute
 * `data-war-align-self="start|center|end|stretch|baseline"`. Placeholder
 * children that render nothing (no content, no size) are hidden with the
 * attribute `data-war-empty`, so they add neither a gap nor a focus stop;
 * add `data-war-keep` to an empty child that must stay. `justify` and `align`
 * use flex-start/flex-end, so they mirror in `dir="rtl"` and on reversed axes.
 *
 * Width and height constraints use logical properties (`inline-size`,
 * `block-size`), so rows follow the writing direction and mirror in RTL.
 * @tag war-stack
 * @attr {string} axis - `column | row | column-reverse | row-reverse` (default `column`). Maps to the issue's `direction`.
 * @attr {string} gap - `none | xs | sm | md | lg | xl | 2xl` or a CSS length (default `md`); a bare number means pixels.
 * @attr {string} row-gap - Gap between lines; overrides `gap`.
 * @attr {string} column-gap - Gap between items of a line; overrides `gap`.
 * @attr {boolean} wrap - Items wrap onto more lines when space runs out (default false).
 * @attr {boolean} wrap-reverse - With `wrap`, lines are stacked in reverse order (default false).
 * @attr {string} responsive-axis - Axis per breakpoint, `base:column md:row` or JSON; keys base, sm (640), md (768), lg (1024), xl (1280).
 * @attr {string} responsive-gap - Gap per breakpoint, same syntax as `responsive-axis`.
 * @attr {string} responsive-wrap - `wrap` per breakpoint as `true|false`, `base:true lg:false` or JSON.
 * @attr {string} responsive-justify - `justify` per breakpoint, `base:center md:between` or JSON.
 * @attr {string} breakpoints - Custom pixel thresholds, `md:600 lg:900` or JSON; keys sm, md, lg, xl. Missing keys keep their defaults; thresholds are normalised to ascend.
 * @attr {string} responsive-basis - `viewport` (default) measures the window; `container` measures the parent element with a `ResizeObserver` (falls back to the window where it is unavailable).
 * @attr {number} viewport-width - Overrides the width used for responsive values (simulation and tests); wins over `responsive-basis`.
 * @attr {boolean} inline - Renders as an inline flex container (default false).
 * @attr {boolean} full-width - Spans the full available inline size (default false).
 * @attr {string} equalize - `none | width | height | both` (default `none`) gives children equal size.
 * @attr {string} min-width - Minimum inline size.
 * @attr {string} max-width - Maximum inline size.
 * @attr {string} min-height - Minimum block size.
 * @attr {string} max-height - Maximum block size.
 * @attr {boolean} grow - Fills the remaining space of a flex parent (default false).
 * @attr {string} overflow - `visible | hidden | clip | auto | scroll` (default `visible`).
 * @attr {string} aspect-ratio - Box ratio such as `16/9`; `none` or empty clears it.
 * @attr {string} align - Cross-axis alignment `stretch | start | center | end | baseline` (default `stretch`).
 * @attr {string} justify - Main-axis distribution `start | center | end | between | around | evenly` (default `start`).
 * @attr {boolean} center - Centers the items on both axes; overrides `align` and `justify` while on (default false).
 * @attr {string} align-content - Distribution of wrapped lines `stretch | start | center | end | between | around` (default `stretch`); no effect on a single line.
 * @attr {string} responsive-align - `align` per breakpoint, `base:stretch md:center` or JSON.
 * @attr {boolean} divider - Draws a line between neighbouring items (basic; refined by the divider area). Vertical items keep inline padding and a line-height of at least 1.4 so tall CJK and Indic glyphs never touch the line.
 * @attr {string} dir - Native `ltr | rtl | auto`. A row flows from the inline start, so it mirrors in `rtl`; `align="start"` and `justify="start"` use flex-start and mirror too. An explicit `dir` on a nested stack wins over its parent. With `auto`, every child without its own `dir` gets `dir="auto"` (marked `data-war-bidi`) so mixed Arabic/Hebrew and Latin items resolve on their own.
 * @attr {boolean} isolate-bidi - Isolates each item (`unicode-bidi: isolate`) so mixed-script text never distorts the neighbouring items (default true); `isolate-bidi="false"` turns it off.
 * @attr {string} locale - BCP 47 tag for the built-in strings and number formats. Order: `locale`, `i18n.locale`, `WarUIConfig.locale`, the nearest `lang` ancestor, `en`. Regional tags use their base dictionary (`es-MX` uses `es`, `zh-TW` uses Traditional Chinese); unknown tags use English. Changes of `lang` and `dir` on the page are observed while mounted and never touch the children, so values and focus stay.
 * @prop {WarStackI18n} i18n - Partial override of the strings (`empty`, `groupLabel`, `countOther`, `countOne`, `countZero`, `countTwo`, `countFew`, `countMany`; `{count}` is the formatted number). Keys left out keep the built-in text. `WarStack.registerLocale(code, dictionary)` adds a language for every stack.
 * @attr {boolean} announce-count-changes - Adds a polite `aria-live` status with the localized item count (`getCountText()`); it updates when items change and when the locale changes.
 * @attr {string} aria-role - `group | list | region` gives the stack that role on its inner container (default none: no role). `list` marks children without a role as `listitem`; a `region` without a name has no role.
 * @attr {string} aria-label - Accessible name of the role; give it in the active language. Without one, `i18n.groupLabel` is used when set.
 * @attr {string} aria-labelledby - Space-separated ids (in the same document or shadow root) whose text names the role; `aria-label` wins.
 * @attr {boolean} roving-focus - Arrow keys move focus between the focusable items (Home and End jump to the ends, disabled items are skipped, focus wraps). Arrows follow the visual direction: in `rtl` and on `*-reverse` axes the forward key flips. Tab order is untouched, so focus is never trapped; text fields keep their arrow keys.
 * @attr {string} padding-inline - Inline padding (`none | xs | sm | md | lg | xl | 2xl` or a CSS length). It is a logical property, so it mirrors with the direction.
 * @attr {boolean} surface - Paints a bordered surface with tokens (`--war-color-surface`, `--war-color-border`) behind the items.
 * @cssprop --war-stac-font-family - Font stack of the stack; the default covers Latin, Arabic, Hebrew, CJK, Cyrillic and Indic scripts with system fonts only, so nothing is downloaded. Falls back to `--war-font-family`.
 * @cssprop --war-stack-line-height - Line height of the items (default 1.5; keep it at 1.4 or more for tall scripts).
 * @fires {CustomEvent<{ count: number; previousCount: number }>} war-items-change - The number of visible items changed after children were added, removed or reordered.
 * A direct child with `data-war-sticky="start"` or `"end"` stays pinned to the
 * start or end of a scrolling stack (`max-height` with `overflow="auto"`).
 * @slot - The stacked items.
 * @csspart base - The flex container.
 * @csspart status - The live count status (only with `announce-count-changes`).
 */
export class WarStack extends WarElement {
  static override properties = {
    axis: { reflect: true },
    gap: { reflect: true },
    rowGap: { attribute: 'row-gap', reflect: true },
    columnGap: { attribute: 'column-gap', reflect: true },
    wrap: { converter: flag, reflect: true },
    wrapReverse: { converter: flag, attribute: 'wrap-reverse', reflect: true },
    responsiveAxis: { attribute: 'responsive-axis' },
    responsiveGap: { attribute: 'responsive-gap' },
    responsiveWrap: { attribute: 'responsive-wrap' },
    responsiveJustify: { attribute: 'responsive-justify' },
    breakpoints: { attribute: 'breakpoints' },
    responsiveBasis: { attribute: 'responsive-basis', reflect: true },
    viewportWidth: { type: Number, attribute: 'viewport-width' },
    inline: { converter: flag, reflect: true },
    fullWidth: { converter: flag, attribute: 'full-width', reflect: true },
    equalize: { reflect: true },
    minWidth: { attribute: 'min-width' },
    maxWidth: { attribute: 'max-width' },
    minHeight: { attribute: 'min-height' },
    maxHeight: { attribute: 'max-height' },
    grow: { converter: flag, reflect: true },
    overflow: { reflect: true },
    aspectRatio: { attribute: 'aspect-ratio' },
    align: { reflect: true },
    justify: { reflect: true },
    center: { converter: flag, reflect: true },
    alignContent: { attribute: 'align-content', reflect: true },
    responsiveAlign: { attribute: 'responsive-align' },
    divider: { converter: flag, reflect: true },
    locale: { reflect: true },
    i18n: { attribute: false },
    isolateBidi: { converter: trueByDefault, attribute: 'isolate-bidi' },
    announceCountChanges: {
      converter: flag,
      attribute: 'announce-count-changes',
      reflect: true,
    },
    ariaRole: { attribute: 'aria-role', reflect: true },
    ariaLabel: { attribute: 'aria-label' },
    ariaLabelledby: { attribute: 'aria-labelledby' },
    rovingFocus: { converter: flag, attribute: 'roving-focus', reflect: true },
    paddingInline: { attribute: 'padding-inline', reflect: true },
    surface: { converter: flag, reflect: true },
    windowWidth: { state: true },
    containerWidth: { state: true },
    itemCount: { state: true },
    localeStamp: { state: true },
  };

  /** Adds or extends the strings of a language for every stack. */
  static registerLocale(
    code: string,
    dictionary: Partial<WarStackStrings>,
  ): void {
    registerStackLocale(code, dictionary);
  }

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        font-family: var(
          --war-stac-font-family,
          var(--war-font-family, system-ui),
          -apple-system,
          'Segoe UI',
          Roboto,
          'Noto Sans',
          'Noto Sans Arabic',
          'Noto Sans Hebrew',
          'Noto Sans Devanagari',
          'Hiragino Sans',
          'Yu Gothic',
          'Noto Sans CJK JP',
          'Malgun Gothic',
          'Microsoft YaHei',
          'PingFang SC',
          sans-serif
        );
        line-height: var(--war-stack-line-height, 1.5);
      }
      :host([inline]) {
        display: inline-flex;
        vertical-align: middle;
        max-inline-size: 100%;
      }
      :host([full-width]) {
        inline-size: 100%;
      }
      :host([grow]) {
        flex: 1 1 auto;
        min-inline-size: 0;
        min-block-size: 0;
      }
      :host([hidden]) {
        display: none;
      }
      .base {
        display: flex;
        flex: 1 1 auto;
        min-inline-size: 0;
        min-block-size: 0;
        max-inline-size: 100%;
        box-sizing: border-box;
        overflow-wrap: anywhere;
        scroll-padding-block: var(--war-stack-sticky-offset, 0px);
      }
      ::slotted(*) {
        max-inline-size: 100%;
      }
      ::slotted([data-war-sticky='start' i]),
      ::slotted([data-war-sticky='end' i]) {
        position: sticky;
        z-index: 1;
        background: var(--war-stack-sticky-background, Canvas);
      }
      ::slotted([data-war-sticky='start' i]) {
        inset-block-start: 0;
      }
      ::slotted([data-war-sticky='end' i]) {
        inset-block-end: 0;
      }
      :host([grow]) .base {
        min-block-size: 0;
      }
      ::slotted([data-war-empty]) {
        display: none;
      }
      ::slotted([data-war-align-self='start' i]) {
        align-self: flex-start;
      }
      ::slotted([data-war-align-self='center' i]) {
        align-self: center;
      }
      ::slotted([data-war-align-self='end' i]) {
        align-self: flex-end;
      }
      ::slotted([data-war-align-self='stretch' i]) {
        align-self: stretch;
      }
      ::slotted([data-war-align-self='baseline' i]) {
        align-self: baseline;
      }
      .equal-main ::slotted(*) {
        flex: 1 1 0%;
        min-inline-size: 0;
      }
      .equal-cross ::slotted(*) {
        align-self: stretch;
      }
      .surface {
        background: var(--war-color-surface);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-md, 0.5rem);
      }
      ::slotted(*) {
        unicode-bidi: isolate;
      }
      :host([data-war-no-isolate]) ::slotted(*) {
        unicode-bidi: normal;
      }
      .wrap ::slotted(*) {
        max-inline-size: 100%;
        overflow-wrap: anywhere;
      }
      ::slotted(:focus-visible) {
        outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
          var(--war-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      .divider.column ::slotted(*),
      .divider.column-reverse ::slotted(*) {
        padding-block: var(--war-stack-divider-padding, var(--war-space-xs, 0.25rem));
      }
      .live {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      .divider.column ::slotted(:not(:first-child)) {
        border-block-start: 1px solid
          var(--war-stack-divider-color, currentColor);
      }
      .divider.column-reverse ::slotted(:not(:first-child)) {
        border-block-end: 1px solid var(--war-stack-divider-color, currentColor);
      }
      .divider.row ::slotted(:not(:first-child)) {
        border-inline-start: 1px solid
          var(--war-stack-divider-color, currentColor);
      }
      .divider.row-reverse ::slotted(:not(:first-child)) {
        border-inline-end: 1px solid
          var(--war-stack-divider-color, currentColor);
      }
      @media (forced-colors: active) {
        .divider ::slotted(*) {
          border-color: CanvasText;
        }
      }
    `,
  ];

  declare axis: string;
  declare gap: string | number | null;
  declare rowGap: string | number | null;
  declare columnGap: string | number | null;
  declare wrap: boolean;
  declare wrapReverse: boolean;
  declare responsiveAxis:
    | { base?: string; sm?: string; md?: string; lg?: string; xl?: string }
    | string
    | null;
  declare responsiveGap:
    | { base?: string; sm?: string; md?: string; lg?: string; xl?: string }
    | string
    | null;
  declare responsiveWrap:
    | { base?: string; sm?: string; md?: string; lg?: string; xl?: string }
    | string
    | boolean
    | null;
  declare responsiveJustify:
    | { base?: string; sm?: string; md?: string; lg?: string; xl?: string }
    | string
    | null;
  declare breakpoints:
    | {
        sm?: string | number;
        md?: string | number;
        lg?: string | number;
        xl?: string | number;
      }
    | string
    | null;
  declare responsiveBasis: string;
  declare viewportWidth: number | null;
  declare inline: boolean;
  declare fullWidth: boolean;
  declare equalize: string;
  declare minWidth: string | null;
  declare maxWidth: string | null;
  declare minHeight: string | null;
  declare maxHeight: string | null;
  declare grow: boolean;
  declare overflow: string;
  declare aspectRatio: string | null;
  declare align: string;
  declare justify: string;
  declare center: boolean;
  declare alignContent: string;
  declare responsiveAlign:
    | { base?: string; sm?: string; md?: string; lg?: string; xl?: string }
    | string
    | null;
  declare divider: boolean;
  declare locale: string | null;
  declare i18n: WarStackI18n | null;
  declare isolateBidi: boolean;
  declare announceCountChanges: boolean;
  declare ariaRole: string | null;
  declare ariaLabel: string | null;
  declare ariaLabelledby: string | null;
  declare rovingFocus: boolean;
  declare paddingInline: string | number | null;
  declare surface: boolean;
  declare private windowWidth: number;
  declare private containerWidth: number | null;
  declare private itemCount: number;
  declare private localeStamp: number;

  constructor() {
    super();
    this.axis = 'column';
    this.gap = DEFAULT_GAP;
    this.rowGap = null;
    this.columnGap = null;
    this.wrap = false;
    this.wrapReverse = false;
    this.responsiveAxis = null;
    this.responsiveGap = null;
    this.responsiveWrap = null;
    this.responsiveJustify = null;
    this.breakpoints = null;
    this.responsiveBasis = 'viewport';
    this.viewportWidth = null;
    this.inline = false;
    this.fullWidth = false;
    this.equalize = 'none';
    this.minWidth = null;
    this.maxWidth = null;
    this.minHeight = null;
    this.maxHeight = null;
    this.grow = false;
    this.overflow = 'visible';
    this.aspectRatio = null;
    this.align = 'stretch';
    this.justify = 'start';
    this.center = false;
    this.alignContent = 'stretch';
    this.responsiveAlign = null;
    this.divider = false;
    this.locale = null;
    this.i18n = null;
    this.isolateBidi = true;
    this.announceCountChanges = false;
    this.ariaRole = null;
    this.ariaLabel = null;
    this.ariaLabelledby = null;
    this.rovingFocus = false;
    this.paddingInline = null;
    this.surface = false;
    this.windowWidth = 0;
    this.containerWidth = null;
    this.itemCount = 0;
    this.localeStamp = 0;
  }

  private stopObserving: (() => void) | undefined;
  private observedBasis = 'viewport';

  /**
   * Observes the parent element when `responsive-basis="container"`. Every
   * access to `ResizeObserver` is guarded: where it is missing or throws, the
   * stack keeps using the window width. Only a change of at least one pixel
   * updates the state, and an immediate flip back to the width before last
   * (a layout feedback loop) is ignored after three flips within 50 ms, so
   * layout updates cannot loop.
   */
  private observeContainer(): void {
    if (this.stopObserving) {
      this.stopObserving();
      this.disposables.delete(this.stopObserving);
      this.stopObserving = undefined;
    }
    this.containerWidth = null;
    this.observedBasis = this.responsiveBasis;
    if (this.responsiveBasis !== 'container' || !this.isConnected) return;
    const target = this.parentElement;
    if (!target) return;
    const measured = target.clientWidth;
    if (measured > 0) this.containerWidth = measured;
    const Observer = (globalThis as { ResizeObserver?: typeof ResizeObserver })
      .ResizeObserver;
    if (typeof Observer !== 'function') return;
    let observer: ResizeObserver | undefined;
    let last = this.containerWidth;
    let before: number | null = null;
    let lastAt = 0;
    let flips = 0;
    try {
      observer = new Observer((entries) => {
        const entry = entries[entries.length - 1];
        const width = entry ? entry.contentRect.width : target.clientWidth;
        if (!Number.isFinite(width) || width <= 0) return;
        if (last !== null && Math.abs(width - last) < 1) return;
        const now = Date.now();
        if (
          before !== null &&
          Math.abs(width - before) < 1 &&
          now - lastAt < 50
        ) {
          flips++;
          if (flips >= 3) return;
        } else flips = 0;
        before = last;
        last = width;
        lastAt = now;
        this.containerWidth = width;
      });
      observer.observe(target);
    } catch {
      observer = undefined;
      return;
    }
    const active = observer;
    const stop = (): void => {
      try {
        active.disconnect();
      } catch {
        /* nothing left to release */
      }
    };
    this.stopObserving = stop;
    this.disposables.add(stop);
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (this.isConnected && this.responsiveBasis !== this.observedBasis)
      this.observeContainer();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // `lang` / `dir` changes on the host or an ancestor only render again:
    // the children are light DOM, so their state and focus are untouched.
    const onLocaleChange = (): void => {
      this.localeStamp += 1;
      this.refreshItems(false);
    };
    this.disposables.add(watchLocale(this, onLocaleChange));
    this.disposables.add(WarUIConfig.subscribe(onLocaleChange));
    this.disposables.add(subscribeStackLocales(onLocaleChange));
    this.addEventListener('keydown', this.onKeydown);
    this.disposables.add(() =>
      this.removeEventListener('keydown', this.onKeydown),
    );
    const view = this.ownerDocument.defaultView;
    this.observeContainer();
    if (!view) return;
    this.windowWidth = view.innerWidth;
    const onResize = (): void => {
      this.windowWidth = view.innerWidth;
    };
    view.addEventListener('resize', onResize);
    this.disposables.add(() => view.removeEventListener('resize', onResize));
    this.refreshItems(false);
    const observer = new MutationObserver(() =>
      queueMicrotask(() => this.refreshItems()),
    );
    observer.observe(this, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    this.disposables.add(() => observer.disconnect());
  }

  /** Number of items in the stack; children with `hidden`, `display: none` or no content take no space and are not counted. */
  getItemCount(): number {
    let count = 0;
    for (const child of Array.from(this.children)) {
      if (child.hasAttribute('slot')) continue;
      const style = (child as HTMLElement).style;
      if (child.hasAttribute('hidden') || style?.display === 'none') continue;
      if (child.hasAttribute('data-war-empty')) continue;
      count++;
    }
    return count;
  }

  /** Resolved axis after the responsive map and the fallback to `column`. Maps to the issue's `getDirection()`. */
  getAxis(): WarStackAxis {
    const width = this.effectiveWidth();
    return (
      pickResponsive(
        parseResponsive(this.responsiveAxis),
        width,
        normalizeAxis,
        this.getBreakpoints(),
      ) ??
      normalizeAxis(this.axis) ??
      'column'
    );
  }

  /** Resolved gap: a preset name or a CSS length. */
  getGap(): string {
    const width = this.effectiveWidth();
    return (
      pickResponsive(
        parseResponsive(this.responsiveGap),
        width,
        normalizeGap,
        this.getBreakpoints(),
      ) ??
      normalizeGap(this.gap) ??
      DEFAULT_GAP
    );
  }

  /** Resolved row and column gaps, after the `rowGap` and `columnGap` overrides. */
  getGaps(): { row: string; column: string } {
    const gap = this.getGap();
    return {
      row: normalizeGap(this.rowGap) ?? gap,
      column: normalizeGap(this.columnGap) ?? gap,
    };
  }

  /** Resolved cross-axis alignment: `center` wins, then `responsiveAlign`, then `align`, then `stretch`. */
  getAlign(): WarStackAlign {
    if (this.center === true) return 'center';
    return (
      pickResponsive(
        parseResponsive(this.responsiveAlign),
        this.effectiveWidth(),
        normalizeAlign,
        this.getBreakpoints(),
      ) ??
      normalizeAlign(this.align) ??
      'stretch'
    );
  }

  /** Resolved main-axis justification: `center` wins, then `responsiveJustify`, then `justify`, then `start`. */
  getJustify(): WarStackJustify {
    if (this.center === true) return 'center';
    return (
      pickResponsive(
        parseResponsive(this.responsiveJustify),
        this.effectiveWidth(),
        normalizeJustify,
        this.getBreakpoints(),
      ) ??
      normalizeJustify(this.justify) ??
      'start'
    );
  }

  /** Resolved distribution of wrapped lines. */
  getAlignContent(): WarStackAlignContent {
    return normalizeAlignContent(this.alignContent) ?? 'stretch';
  }

  /** Locale of the strings and numbers (see the `locale` attribute). */
  get resolvedLocale(): string {
    const config = WarUIConfig.get();
    return resolveLocale(this.locale, this.i18n?.locale, [
      config.locale ?? '',
      closestAttribute(this, 'lang') ?? '',
    ]);
  }

  /** Writing direction the stack follows: `ltr` or `rtl`. `dir="auto"` reads the first strong letter of the text, then the locale script. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const value = closestAttribute(
      this,
      'dir',
      (text) => ['ltr', 'rtl', 'auto'].includes(text.toLowerCase()),
    )?.toLowerCase();
    if (value === 'ltr' || value === 'rtl') return value;
    if (value === 'auto')
      return (
        detectDirection(this.textContent ?? '') ??
        resolveDirection(this.resolvedLocale, 'auto')
      );
    return 'ltr';
  }

  /** Built-in strings of the resolved locale with the global and own `i18n` overrides on top. */
  getStrings(): WarStackStrings {
    return resolveStackStrings(
      this.resolvedLocale,
      WarUIConfig.get().i18n,
      this.i18n,
    );
  }

  /** `count` (default: the item count) formatted with `Intl.NumberFormat` for the resolved locale. */
  getFormattedCount(count: number = this.getItemCount()): string {
    return formatStackCount(count, this.resolvedLocale);
  }

  /** Localized count text (`1,200 items`), or the empty text for zero. */
  getCountText(count: number = this.getItemCount()): string {
    return stackCountText(count, this.resolvedLocale, this.getStrings());
  }

  /** Role and accessible name applied to the inner container. */
  getAccessibility(): { role: string | undefined; label: string | undefined } {
    const role = enumOr(
      String(this.ariaRole ?? '')
        .trim()
        .toLowerCase(),
      ROLES,
      undefined,
    );
    if (!role) return { role: undefined, label: undefined };
    let label = (this.ariaLabel ?? '').trim();
    if (!label && this.ariaLabelledby) {
      const root = this.getRootNode() as Document | ShadowRoot;
      label = this.ariaLabelledby
        .split(/\s+/)
        .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
        .filter(Boolean)
        .join(' ');
    }
    if (!label) label = this.getStrings().groupLabel.trim();
    if (!label) {
      devWarn('war-stack', `aria-role="${role}" needs an aria-label.`);
      return { role: role === 'region' ? undefined : role, label: undefined };
    }
    return { role, label };
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (!this.rovingFocus || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as Element | null;
    if (!target?.closest || target.closest('war-stack') !== this) return;
    if (target.closest(TEXT_ENTRY)) return;
    const items = Array.from(this.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (item) =>
        !item.matches(':disabled') &&
        !item.closest('[hidden],[data-war-empty],[inert]') &&
        item.closest('war-stack') === this,
    );
    const current = items.findIndex(
      (item) => item === target || item.contains(target),
    );
    if (current < 0) return;
    const axis = this.getAxis();
    const reversed = axis.endsWith('reverse');
    let forward: string;
    let back: string;
    if (axis.startsWith('row')) {
      // Arrows follow the visual direction: the flow flips in rtl and on reverse axes.
      const leftward = (this.resolvedDirection === 'rtl') !== reversed;
      forward = leftward ? 'ArrowLeft' : 'ArrowRight';
      back = leftward ? 'ArrowRight' : 'ArrowLeft';
    } else {
      forward = reversed ? 'ArrowUp' : 'ArrowDown';
      back = reversed ? 'ArrowDown' : 'ArrowUp';
    }
    let next: number;
    if (event.key === forward) next = (current + 1) % items.length;
    else if (event.key === back)
      next = (current - 1 + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else return;
    event.preventDefault();
    items[next]?.focus();
  };

  private effectiveWidth(): number {
    const forced = Number(this.viewportWidth);
    return this.viewportWidth !== null &&
      this.viewportWidth !== undefined &&
      Number.isFinite(forced)
      ? forced
      : this.responsiveBasis === 'container' && this.containerWidth !== null
        ? this.containerWidth
        : this.windowWidth;
  }

  /** Resolved pixel thresholds of the responsive keys, after `breakpoints`. */
  getBreakpoints(): WarStackBreakpoints {
    return resolveBreakpoints(this.breakpoints);
  }

  /** Resolved `wrap`: `responsiveWrap` for the current width, else `wrap`. */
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

  /** Marks placeholder children that render nothing and emits `war-items-change` when the count changed. */
  private refreshItems(notify = true): void {
    const auto =
      this.isolateBidi !== false &&
      this.getAttribute('dir')?.trim().toLowerCase() === 'auto';
    const list =
      enumOr(
        String(this.ariaRole ?? '')
          .trim()
          .toLowerCase(),
        ROLES,
        undefined,
      ) === 'list';
    for (const child of Array.from(this.children)) {
      if (child.hasAttribute('slot')) continue;
      const empty = isEmptyItem(child);
      if (empty !== child.hasAttribute('data-war-empty'))
        child.toggleAttribute('data-war-empty', empty);
      // dir="auto" on the stack: every item resolves its own direction.
      if (auto && !child.hasAttribute('dir')) {
        child.setAttribute('dir', 'auto');
        child.setAttribute('data-war-bidi', '');
      } else if (!auto && child.hasAttribute('data-war-bidi')) {
        child.removeAttribute('dir');
        child.removeAttribute('data-war-bidi');
      }
      // role="list" needs listitem children; roles the author set stay.
      if (list && !child.hasAttribute('role')) {
        child.setAttribute('role', 'listitem');
        child.setAttribute('data-war-listitem', '');
      } else if (!list && child.hasAttribute('data-war-listitem')) {
        child.removeAttribute('role');
        child.removeAttribute('data-war-listitem');
      }
    }
    const previousCount = this.itemCount;
    const count = this.getItemCount();
    this.itemCount = count;
    if (notify && count !== previousCount)
      this.emit<WarStackItemsChangeDetail>('items-change', {
        count,
        previousCount,
      });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('equalize'))
      this.equalize = enumOr(this.equalize, EQUALIZE_MODES, 'none');
    if (changed.has('overflow'))
      this.overflow = enumOr(this.overflow, OVERFLOWS, 'visible');
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('isolateBidi'))
      this.toggleAttribute('data-war-no-isolate', this.isolateBidi === false);
    if (changed.has('ariaRole') || changed.has('isolateBidi'))
      this.refreshItems(false);
  }

  protected override render() {
    const axis = this.getAxis();
    const gaps = this.getGaps();
    const equalize = this.equalize as WarStackEqualize;
    const horizontal = axis.startsWith('row');
    const equalMain =
      equalize === 'both' || equalize === (horizontal ? 'width' : 'height');
    const equalCross =
      equalize === 'both' || equalize === (horizontal ? 'height' : 'width');
    const wrapping = this.getWrap();
    const overflow = this.overflow as WarStackOverflow;
    const classes = [
      'base',
      axis,
      equalMain ? 'equal-main' : '',
      equalCross ? 'equal-cross' : '',
      this.divider ? 'divider' : '',
      wrapping ? 'wrap' : '',
      this.surface ? 'surface' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const ratio = normalizeRatio(this.aspectRatio);
    const padding = normalizeGap(this.paddingInline);
    const { role, label } = this.getAccessibility();
    const styles: Record<string, string> = {
      'padding-inline': padding ? gapCss(padding) : '',
      'flex-direction': axis,
      'flex-wrap': wrapping
        ? this.wrapReverse
          ? 'wrap-reverse'
          : 'wrap'
        : 'nowrap',
      'align-items': alignCss(this.getAlign()),
      'justify-content': alignCss(this.getJustify()),
      'align-content': alignCss(this.getAlignContent()),
      'row-gap': gapCss(gaps.row),
      'column-gap': gapCss(gaps.column),
      overflow: enumOr(overflow, OVERFLOWS, 'visible'),
      'min-inline-size': normalizeLength(this.minWidth) ?? '',
      'max-inline-size': normalizeLength(this.maxWidth) ?? '',
      'min-block-size': normalizeLength(this.minHeight) ?? '',
      'max-block-size': normalizeLength(this.maxHeight) ?? '',
      'aspect-ratio': ratio ?? '',
    };
    return html`<div
        part="base"
        class=${classes}
        style=${styleMap(styles)}
        role=${role ?? nothing}
        aria-label=${label ?? nothing}
        lang=${this.locale?.trim() || nothing}
      >
        <slot @slotchange=${() => this.refreshItems()}></slot>
      </div>
      ${this.announceCountChanges
        ? html`<div
            class="live"
            part="status"
            role="status"
            aria-live="polite"
            lang=${this.resolvedLocale}
          >
            ${this.getCountText(this.itemCount)}
          </div>`
        : nothing}`;
  }
}

defineWarElement('stack', WarStack);

declare global {
  interface HTMLElementTagNameMap {
    'war-stack': WarStack;
  }
}
