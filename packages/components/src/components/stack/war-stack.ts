import { css, html, type PropertyDeclaration, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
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
import { stackDividerFlags } from '../divider/divider-contexts.js';

const DEFAULT_GAP = 'md';

/** Divider inset modes. */
export const DIVIDER_INSETS = ['none', 'inset', 'middle'] as const;
export type WarStackDividerInset = (typeof DIVIDER_INSETS)[number];

/** Layout presets. */
export const STACK_VARIANTS = ['plain', 'card', 'toolbar'] as const;
export type WarStackVariant = (typeof STACK_VARIANTS)[number];

interface Preset {
  axis?: string;
  gap?: string;
  align?: string;
  justify?: string;
  divider?: boolean;
}

const PRESETS: Record<WarStackVariant, Preset> = {
  plain: {},
  card: { gap: 'md', divider: true },
  toolbar: { axis: 'row', gap: 'sm', align: 'center' },
};
const PRESETTABLE = new Set(['axis', 'gap', 'align', 'justify', 'divider']);

/** Measured position of one divider, in pixels relative to the stack. */
interface DividerBox {
  pos: number;
  start: number;
  len: number;
  off: boolean;
}

const round = (value: number): number => Math.round(value * 100) / 100;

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
 * @attr {boolean} divider - Draws a line between neighbouring items (default false): horizontal in column stacks, vertical in row stacks, never before the first or after the last visible item, none for 0 or 1 item. Lines are decorative `aria-hidden` elements centred in the gap.
 * @attr {string} divider-inset - `none | inset | middle` (default `none`): full-bleed, indented at the start (mirrors in RTL), or indented on both ends.
 * @attr {boolean} hide-divider-on-wrap - With `wrap`, hides all dividers while the items wrap onto more than one line (default false).
 * @attr {string} variant - `plain | card | toolbar` (default `plain`). Presets for `axis`, `gap`, `align` and `divider`; explicit attributes win.
 * @cssprop --war-stac-divider-color - Divider colour (default theme border colour); `--war-stack-divider-color` is the long alias.
 * @cssprop --war-stac-divider-width - Divider thickness (default `1px`).
 * @cssprop --war-stac-divider-inset - Indent used by `divider-inset` (default `--war-space-lg`).
 * @csspart divider - Each decorative divider line.
 * @fires {CustomEvent<{ count: number; previousCount: number }>} war-items-change - The number of visible items changed after children were added, removed or reordered.
 * A direct child with `data-war-sticky="start"` or `"end"` stays pinned to the
 * start or end of a scrolling stack (`max-height` with `overflow="auto"`).
 * @slot - The stacked items.
 * @csspart base - The flex container.
 * @cssprop --war-stack-divider-color - Colour of the dividers (default `currentColor`).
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
    dividerInset: { attribute: 'divider-inset', reflect: true },
    hideDividerOnWrap: {
      converter: flag,
      attribute: 'hide-divider-on-wrap',
      reflect: true,
    },
    variant: { reflect: true },
    dividerBoxes: { state: true },
    windowWidth: { state: true },
    containerWidth: { state: true },
    itemCount: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: flex;
        flex-direction: column;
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
      :host([variant='card']) {
        box-sizing: border-box;
        padding: var(--war-space-md, 1rem);
        border: 1px solid var(--war-color-border-subtle, currentColor);
        border-radius: var(--war-radius-md, 0.5rem);
        background: var(--war-color-surface, transparent);
      }
      :host([variant='toolbar']) {
        padding-inline: var(--war-space-sm, 0.5rem);
      }
      .base {
        position: relative;
        --_w: var(
          --war-stac-divider-width,
          var(--war-stack-divider-width, 1px)
        );
      }
      /* Dividers are decorative overlay lines centred in the gap. */
      .rule {
        position: absolute;
        pointer-events: none;
        --_ins-s: 0px;
        --_ins-e: 0px;
        background-color: var(
          --war-stac-divider-color,
          var(
            --war-stack-divider-color,
            var(--war-color-border-subtle, currentColor)
          )
        );
      }
      .rule[hidden] {
        display: none;
      }
      .rule.h {
        inset-inline-start: calc(var(--_start, 0px) + var(--_ins-s));
        inline-size: calc(var(--_len, 0px) - var(--_ins-s) - var(--_ins-e));
        inset-block-start: var(--_pos, 0px);
        block-size: var(--_w);
        margin-block-start: calc(var(--_w) / -2);
      }
      .rule.v {
        inset-inline-start: var(--_pos, 0px);
        inline-size: var(--_w);
        margin-inline-start: calc(var(--_w) / -2);
        inset-block-start: calc(var(--_start, 0px) + var(--_ins-s));
        block-size: calc(var(--_len, 0px) - var(--_ins-s) - var(--_ins-e));
      }
      .base[data-inset='inset'] .rule {
        --_ins-s: var(--war-stac-divider-inset, var(--war-space-lg, 1rem));
      }
      .base[data-inset='middle'] .rule {
        --_ins-s: var(--war-stac-divider-inset, var(--war-space-lg, 1rem));
        --_ins-e: var(--war-stac-divider-inset, var(--war-space-lg, 1rem));
      }
      @media (forced-colors: active) {
        .rule {
          background-color: CanvasText;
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
  declare dividerInset: string;
  declare hideDividerOnWrap: boolean;
  declare variant: string;
  declare private dividerBoxes: DividerBox[];
  declare private windowWidth: number;
  declare private containerWidth: number | null;
  declare private itemCount: number;
  /** Properties the author set; they win over the `variant` preset. */
  private explicit = new Set<string>();
  private ready = false;
  private layoutObserver: ResizeObserver | null = null;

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
    this.dividerInset = 'none';
    this.hideDividerOnWrap = false;
    this.variant = 'plain';
    this.dividerBoxes = [];
    this.windowWidth = 0;
    this.containerWidth = null;
    this.itemCount = 0;
    this.ready = true;
  }

  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: PropertyDeclaration,
    ...rest: [boolean?, unknown?]
  ): void {
    if (
      this.ready &&
      typeof name === 'string' &&
      PRESETTABLE.has(name) &&
      !this.explicit.has(name)
    ) {
      // A value equal to the default still overrides the preset, so re-render.
      this.explicit.add(name);
      super.requestUpdate();
    }
    super.requestUpdate.call(this, name, oldValue, options, ...rest);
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
    this.markDividers();
    this.measureDividers();
    this.observeLayout();
  }

  override connectedCallback(): void {
    super.connectedCallback();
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
      attributes: true,
      attributeFilter: ['hidden', 'style', 'data-war-keep'],
    });
    this.disposables.add(() => observer.disconnect());
    this.disposables.add(() => {
      try {
        this.layoutObserver?.disconnect();
      } catch {
        /* nothing left to release */
      }
      this.layoutObserver = null;
    });
  }

  /** Items that take space: no `slot`, not `hidden`, not `display: none`, not empty placeholders. */
  private visibleItems(): HTMLElement[] {
    const items: HTMLElement[] = [];
    for (const child of Array.from(this.children)) {
      if (child.hasAttribute('slot')) continue;
      const style = (child as HTMLElement).style;
      if (child.hasAttribute('hidden') || style?.display === 'none') continue;
      if (child.hasAttribute('data-war-empty')) continue;
      items.push(child as HTMLElement);
    }
    return items;
  }

  /** Number of items in the stack; children with `hidden`, `display: none` or no content take no space and are not counted. */
  getItemCount(): number {
    return this.visibleItems().length;
  }

  /** Resolved layout variant. */
  getVariant(): WarStackVariant {
    return enumOr(this.variant, STACK_VARIANTS, 'plain');
  }

  /** Resolved divider inset mode. */
  getDividerInset(): WarStackDividerInset {
    return enumOr(this.dividerInset, DIVIDER_INSETS, 'none');
  }

  /** Whether dividers are on: an explicit `divider` wins over the variant preset. */
  hasDivider(): boolean {
    return this.preset('divider', this.divider === true);
  }

  /** Number of dividers that are currently shown (`n - 1` for `n` items, none while hidden on wrap). */
  getDividerCount(): number {
    return this.renderedDividers().filter((box) => !box.hidden).length;
  }

  private preset<T>(name: keyof Preset, value: T): T {
    if (this.explicit.has(name)) return value;
    const preset = PRESETS[this.getVariant()][name];
    return (preset as unknown as T | undefined) ?? value;
  }

  /** One entry per divider with its `hidden` state; derived from the visible items. */
  private renderedDividers(): {
    box: DividerBox | undefined;
    hidden: boolean;
  }[] {
    if (!this.hasDivider()) return [];
    const count = Math.max(0, this.getItemCount() - 1);
    const boxes = this.dividerBoxes;
    const wrapped =
      this.hideDividerOnWrap === true && boxes.some((box) => box.off);
    return Array.from({ length: count }, (_, i) => {
      const box = boxes[i];
      return { box, hidden: wrapped || box?.off === true };
    });
  }

  /** Measures the gap between neighbouring items; rendering stays purely decorative. */
  private measureDividers(): void {
    const base = this.renderRoot.querySelector<HTMLElement>('.base');
    const boxes: DividerBox[] = [];
    if (base && this.hasDivider()) {
      const items = this.visibleItems();
      const horizontal = this.getAxis().startsWith('row');
      const outer = base.getBoundingClientRect();
      const rtl = this.ownerDocument.defaultView
        ? this.ownerDocument.defaultView.getComputedStyle(base).direction ===
          'rtl'
        : false;
      for (let i = 0; i + 1 < items.length; i++) {
        const a = items[i]!.getBoundingClientRect();
        const b = items[i + 1]!.getBoundingClientRect();
        const top = Math.min(a.top, b.top);
        const bottom = Math.max(a.bottom, b.bottom);
        const sized =
          a.width > 0 && a.height > 0 && b.width > 0 && b.height > 0;
        if (horizontal) {
          const first = a.left <= b.left ? a : b;
          const second = first === a ? b : a;
          const x = (first.right + second.left) / 2;
          const overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          boxes.push({
            pos: round(rtl ? outer.right - x : x - outer.left),
            start: round(top - outer.top),
            len: round(bottom - top),
            off: this.wrap === true && sized && overlap <= 0,
          });
        } else {
          const first = a.top <= b.top ? a : b;
          const second = first === a ? b : a;
          const y = (first.bottom + second.top) / 2;
          const overlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          boxes.push({
            pos: round(y - outer.top),
            start: 0,
            len: round(outer.width),
            off: this.wrap === true && sized && overlap <= 0,
          });
        }
      }
    }
    if (JSON.stringify(boxes) !== JSON.stringify(this.dividerBoxes))
      this.dividerBoxes = boxes;
  }

  /** Re-measures when the stack or an item changes size. */
  private observeLayout(): void {
    if (typeof ResizeObserver === 'undefined') return;
    try {
      this.layoutObserver ??= new ResizeObserver(() => this.measureDividers());
      this.layoutObserver.disconnect();
      if (!this.hasDivider()) return;
      const base = this.renderRoot.querySelector('.base');
      if (base) this.layoutObserver.observe(base);
      for (const item of this.visibleItems()) this.layoutObserver.observe(item);
    } catch {
      /* ResizeObserver unavailable or failing: dividers measure on updates only. */
    }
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
      normalizeAxis(this.preset('axis', this.axis)) ??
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
      normalizeGap(this.preset<string | number | null>('gap', this.gap)) ??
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
      normalizeAlign(this.preset('align', this.align)) ??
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
      normalizeJustify(this.preset('justify', this.justify)) ??
      'start'
    );
  }

  /** Resolved distribution of wrapped lines. */
  getAlignContent(): WarStackAlignContent {
    return normalizeAlignContent(this.alignContent) ?? 'stretch';
  }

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
  /** Marks the children that draw a divider: visible ones after the first, not at a wrapped line start. */
  private markDividers(): void {
    const children = Array.from(this.children).filter(
      (child) => !child.hasAttribute('slot'),
    );
    const horizontal = this.getAxis().startsWith('row');
    const flags = stackDividerFlags(
      children.map((child) => {
        const el = child as HTMLElement;
        const visible =
          !child.hasAttribute('hidden') &&
          el.style?.display !== 'none' &&
          !child.hasAttribute('data-war-empty');
        const line = this.wrap
          ? horizontal
            ? el.offsetTop
            : el.offsetLeft
          : 0;
        return { visible, line };
      }),
    );
    children.forEach((child, i) =>
      child.toggleAttribute('data-war-divided', this.divider && flags[i]!),
    );
  }

  private refreshItems(notify = true): void {
    for (const child of Array.from(this.children)) {
      if (child.hasAttribute('slot')) continue;
      const empty = isEmptyItem(child);
      if (empty !== child.hasAttribute('data-war-empty'))
        child.toggleAttribute('data-war-empty', empty);
    }
    this.markDividers();
    const previousCount = this.itemCount;
    const count = this.getItemCount();
    this.itemCount = count;
    // Order, visibility or size may have changed without a count change.
    if (this.hasDivider()) this.requestUpdate();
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
    if (changed.has('dividerInset'))
      this.dividerInset = enumOr(this.dividerInset, DIVIDER_INSETS, 'none');
    if (changed.has('variant'))
      this.variant = enumOr(this.variant, STACK_VARIANTS, 'plain');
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
      this.hasDivider() ? 'divider' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const ratio = normalizeRatio(this.aspectRatio);
    const styles: Record<string, string> = {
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
    const orientation = horizontal ? 'v' : 'h';
    return html`<div
      part="base"
      class=${classes}
      data-inset=${this.getDividerInset()}
      style=${styleMap(styles)}
    >
      <slot @slotchange=${() => this.refreshItems()}></slot>
      ${this.renderedDividers().map(
        ({ box, hidden }) =>
          html`<div
            part="divider"
            class="rule ${orientation}"
            aria-hidden="true"
            ?hidden=${hidden}
            style=${
              box
                ? `--_pos:${box.pos}px;--_start:${box.start}px;--_len:${box.len}px`
                : ''
            }
          ></div>`,
      )}
    </div>`;
  }
}

defineWarElement('stack', WarStack);

declare global {
  interface HTMLElementTagNameMap {
    'war-stack': WarStack;
  }
}
