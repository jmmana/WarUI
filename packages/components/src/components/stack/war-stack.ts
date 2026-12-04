import { css, html, nothing, unsafeCSS, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { themes } from '@warlockcode/warui-themes';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { enumOr } from '../../base/variants.js';
import {
  DENSITY_GAP,
  DENSITY_PADDING,
  EQUALIZE_MODES,
  OVERFLOWS,
  alignCss,
  gapCss,
  isEmptyItem,
  normalizeAlign,
  normalizeAlignContent,
  normalizeDensity,
  normalizeDividerStyle,
  normalizeJustify,
  normalizeAxis,
  normalizeGap,
  normalizeLength,
  normalizePadding,
  normalizeRatio,
  normalizeRounded,
  normalizeTheme,
  paddingCss,
  parseResponsive,
  pickResponsive,
  radiusCss,
  type WarStackAlign,
  type WarStackAlignContent,
  type WarStackAxis,
  type WarStackDensity,
  type WarStackEqualize,
  type WarStackJustify,
  type WarStackOverflow,
  type WarStackTheme,
} from './stack-geometry.js';

const DEFAULT_GAP = 'md';
const DEFAULT_DENSITY: WarStackDensity = 'comfortable';
/** Prefix of the slot names given to items while dividers are drawn. */
const ITEM_SLOT = 'war-item-';

type ResolvedTheme = Exclude<WarStackTheme, 'auto'>;
type ThemeColors = Record<string, string>;
const themeColors = (name: ResolvedTheme): ThemeColors =>
  themes[name];
/** The few colours the stack itself paints with. */
const OWN_KEYS = [
  'surface',
  'on-surface',
  'border',
  'border-subtle',
  'focus-ring',
] as const;
const colorDecls = (
  prefix: string,
  name: ResolvedTheme,
  keys: readonly string[],
): string =>
  keys.map((key) => `${prefix}${key}: ${themeColors(name)[key]};`).join('\n');
const themeRules = (): string =>
  (['light', 'dark', 'high-contrast'] as const)
    .map((name) => {
      const scheme = name === 'light' ? 'light' : 'dark';
      const hc = name === 'high-contrast' ? '--stac-hc-width: 2px;' : '';
      const full = colorDecls(
        '--war-color-',
        name,
        Object.keys(themeColors(name)),
      );
      const own = colorDecls('--war-color-', name, OWN_KEYS);
      return `
      :host([theme='${name}']:not([unstyled])) { color-scheme: ${scheme}; ${full} ${hc} }
      :host([data-war-scope='${name}']:not([theme='light']):not([theme='dark']):not([theme='high-contrast']):not([unstyled])) { color-scheme: ${scheme}; ${own} ${hc} }`;
    })
    .join('\n');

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
 * @attr {number} viewport-width - Overrides the viewport width used for responsive values (simulation and tests).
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
 * @attr {boolean} divider - Draws a line between neighbouring items. While on, the items get the slot names `war-item-N` so the line can be a real `part="divider"` element.
 * @attr {string} divider-style - `solid | dashed | dotted` (default `solid`).
 * @attr {string} theme - `auto | light | dark | high-contrast` (default `auto`). `auto` follows the nearest `[data-theme]` or `.dark` ancestor, then `prefers-color-scheme`.
 * @attr {string} density - `compact | comfortable | spacious`. Unset follows the nearest `[data-war-density]` or `war-config-provider[density]` ancestor, then `comfortable`.
 * @attr {string} padding - `none | xs | sm | md | lg | xl` or a CSS length; overrides `--war-stac-padding`.
 * @attr {string} padding-inline - Inline-axis padding, same values as `padding`.
 * @attr {string} padding-block - Block-axis padding, same values as `padding`.
 * @attr {boolean} surface - Paints a surface backdrop (default false).
 * @attr {boolean} bordered - Draws a border around the stack (default false).
 * @attr {string} rounded - `none | sm | md | lg | xl | full`; overrides `--war-stac-radius`.
 * @attr {boolean} unstyled - Drops surface, border, divider colour and theme styling; layout stays (default false).
 * @fires {CustomEvent<{ count: number; previousCount: number }>} war-items-change - The number of visible items changed after children were added, removed or reordered.
 * @slot - The stacked items.
 * @slot header - Optional header above the items; collapses when empty.
 * @slot footer - Optional footer below the items; collapses when empty.
 * @csspart container - The framed box around header, items and footer (surface, border, radius, padding).
 * @csspart base - The flex container of the items.
 * @csspart divider - A divider line between two items (decorative, `aria-hidden`).
 * @csspart header - The header wrapper.
 * @csspart footer - The footer wrapper.
 * @cssprop --war-stac-gap - Gap between items; used when `gap` is not set (default follows the density).
 * @cssprop --war-stac-padding - Padding of the box (default `0`, or the density padding with `surface` or `bordered`).
 * @cssprop --war-stac-padding-inline - Inline padding; falls back to `--war-stac-padding`.
 * @cssprop --war-stac-padding-block - Block padding; falls back to `--war-stac-padding`.
 * @cssprop --war-stac-divider-color - Divider colour (default `--war-color-border`).
 * @cssprop --war-stac-divider-width - Divider thickness (default `--war-border-width`).
 * @cssprop --war-stac-surface-bg - Surface background (default a subtle tint of `--war-color-surface`).
 * @cssprop --war-stac-border-color - Border colour (default `--war-color-border`).
 * @cssprop --war-stac-border-width - Border width (default `--war-border-width`).
 * @cssprop --war-stac-radius - Border radius; used when `rounded` is not set.
 * @cssprop --war-stac-focus-color - Focus ring colour of elements inside the stack's shadow tree.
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
    dividerStyle: { attribute: 'divider-style', reflect: true },
    theme: { reflect: true },
    density: { reflect: true },
    padding: { reflect: true },
    paddingInline: { attribute: 'padding-inline', reflect: true },
    paddingBlock: { attribute: 'padding-block', reflect: true },
    surface: { converter: flag, reflect: true },
    bordered: { converter: flag, reflect: true },
    rounded: { reflect: true },
    unstyled: { converter: flag, reflect: true },
    windowWidth: { state: true },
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
        box-sizing: border-box;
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
      .container {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        min-inline-size: 0;
        min-block-size: 0;
        box-sizing: border-box;
        row-gap: var(--stac-section-gap, 0);
        padding-block: var(--stac-pad-block, var(--war-stac-padding, 0));
        padding-inline: var(--stac-pad-inline, var(--war-stac-padding, 0));
        border-radius: var(--stac-radius, var(--war-stac-radius, 0));
      }
      .container.surface {
        background: var(--war-stac-surface-bg, var(--stac-surface));
      }
      .container.bordered {
        border: var(--war-stac-border-width, var(--war-border-width, 1px)) solid
          var(--war-stac-border-color, var(--stac-border));
      }
      .container.unstyled {
        background: none;
        border-color: transparent;
      }
      .header,
      .footer {
        min-inline-size: 0;
        position: var(--war-stac-header-position, static);
        inset-block-start: 0;
      }
      .footer {
        position: static;
      }
      .header[hidden],
      .footer[hidden] {
        display: none;
      }
      *:focus-visible {
        outline-color: var(--war-stac-focus-color, var(--stac-focus));
      }
      .divider-line {
        flex: none;
        align-self: stretch;
        box-sizing: border-box;
        border-style: var(--stac-divider-style, solid);
        border-width: 0;
        border-color: var(--war-stac-divider-color, var(--stac-divider));
        --stac-dw: var(
          --war-stac-divider-width,
          var(--stac-hc-width, var(--war-border-width, 1px))
        );
      }
      .column > .divider-line,
      .column-reverse > .divider-line {
        border-block-start-width: var(--stac-dw);
      }
      .row > .divider-line,
      .row-reverse > .divider-line {
        border-inline-start-width: var(--stac-dw);
      }
      :host([unstyled]) .divider-line {
        border-color: transparent;
      }
      @media (forced-colors: active) {
        :host(:not([unstyled])) .divider-line {
          border-color: CanvasText;
        }
        .container.bordered:not(.unstyled) {
          border-color: CanvasText;
        }
      }
      @media print {
        :host {
          print-color-adjust: exact;
          -webkit-print-color-adjust: exact;
        }
        :host(:not([unstyled])) {
          color: CanvasText;
        }
        .container.surface:not(.unstyled) {
          background: none;
        }
        .container.bordered:not(.unstyled),
        :host(:not([unstyled])) .divider-line {
          border-color: CanvasText;
        }
        .container,
        .base {
          overflow: visible;
        }
        ::slotted(*) {
          break-inside: avoid;
        }
      }
    `,
    css`
      :host {
        --stac-surface: var(--war-color-surface, Canvas);
        --stac-border: var(--war-color-border, currentColor);
        --stac-divider: var(
          --war-stack-divider-color,
          var(--war-color-border, currentColor)
        );
        --stac-focus: var(--war-color-focus-ring, Highlight);
      }
      @media (prefers-color-scheme: dark) {
        :host([data-war-theme='auto']:not([unstyled])) {
          ${unsafeCSS(colorDecls('--war-color-', 'dark', OWN_KEYS))}
        }
      }
      @supports (color: color-mix(in srgb, currentColor 6%, transparent)) {
        :host {
          --stac-surface: color-mix(
            in srgb,
            var(--war-color-on-surface, CanvasText) 6%,
            var(--war-color-surface, Canvas)
          );
        }
      }
      ${unsafeCSS(themeRules())}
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
  declare dividerStyle: string;
  declare theme: string;
  declare density: string | null;
  declare padding: string | number | null;
  declare paddingInline: string | number | null;
  declare paddingBlock: string | number | null;
  declare surface: boolean;
  declare bordered: boolean;
  declare rounded: string | null;
  declare unstyled: boolean;
  declare private windowWidth: number;
  declare private itemCount: number;

  constructor() {
    super();
    this.axis = 'column';
    this.gap = null;
    this.rowGap = null;
    this.columnGap = null;
    this.wrap = false;
    this.wrapReverse = false;
    this.responsiveAxis = null;
    this.responsiveGap = null;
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
    this.dividerStyle = 'solid';
    this.theme = 'auto';
    this.density = null;
    this.padding = null;
    this.paddingInline = null;
    this.paddingBlock = null;
    this.surface = false;
    this.bordered = false;
    this.rounded = null;
    this.unstyled = false;
    this.windowWidth = 0;
    this.itemCount = 0;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.syncThemeAttributes();
    const view = this.ownerDocument.defaultView;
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
      attributeFilter: ['hidden', 'style'],
    });
    this.disposables.add(() => observer.disconnect());
    // Theme and density follow the ancestors: watch the attributes that carry them.
    const ancestors = new MutationObserver(() => {
      this.syncThemeAttributes();
      this.requestUpdate();
    });
    for (const element of this.ancestorElements())
      ancestors.observe(element, {
        attributes: true,
        attributeFilter: ['data-theme', 'class', 'density', 'data-war-density'],
      });
    this.disposables.add(() => ancestors.disconnect());
    const scheme = view.matchMedia?.('(prefers-color-scheme: dark)');
    if (scheme?.addEventListener) {
      const onScheme = (): void => this.requestUpdate();
      scheme.addEventListener('change', onScheme);
      this.disposables.add(() =>
        scheme.removeEventListener('change', onScheme),
      );
    }
  }

  /** Ancestors in the flattened tree, nearest first; crosses shadow roots. */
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

  /** Theme of the nearest `[data-theme]` or `.dark` ancestor; `undefined` when there is none or it says `auto`. */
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

  /** Density in effect: own `density`, else the nearest provider or `data-war-density` ancestor, else `comfortable`. */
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

  /** The stacked items: children without an own `slot`, plus those the stack slotted itself for dividers. */
  private itemChildren(): Element[] {
    return Array.from(this.children).filter((child) => {
      const slot = child.getAttribute('slot');
      return (
        slot === null ||
        (child.hasAttribute('data-war-item') && slot.startsWith(ITEM_SLOT))
      );
    });
  }

  /** Gives every item its own slot while dividers are drawn, and takes the slots away again afterwards. */
  private syncItemSlots(): void {
    for (const child of Array.from(this.children)) {
      if (
        child.hasAttribute('data-war-item') &&
        !(child.getAttribute('slot') ?? '').startsWith(ITEM_SLOT)
      )
        child.removeAttribute('data-war-item');
    }
    const items = this.itemChildren();
    if (this.divider === true) {
      items.forEach((child, index) => {
        const slot = `${ITEM_SLOT}${index}`;
        if (child.getAttribute('slot') !== slot)
          child.setAttribute('slot', slot);
        if (!child.hasAttribute('data-war-item'))
          child.setAttribute('data-war-item', '');
      });
    } else {
      for (const child of items) {
        if (!child.hasAttribute('data-war-item')) continue;
        child.removeAttribute('slot');
        child.removeAttribute('data-war-item');
      }
    }
  }

  private static isVisibleItem(child: Element): boolean {
    const style = (child as HTMLElement).style;
    return !(
      child.hasAttribute('hidden') ||
      style?.display === 'none' ||
      child.hasAttribute('data-war-empty')
    );
  }

  /** Number of items in the stack; children with `hidden`, `display: none` or no content take no space and are not counted. */
  getItemCount(): number {
    return this.itemChildren().filter((child) => WarStack.isVisibleItem(child)).length;
  }

  /** Resolved axis after the responsive map and the fallback to `column`. Maps to the issue's `getDirection()`. */
  getAxis(): WarStackAxis {
    const width = this.effectiveWidth();
    return (
      pickResponsive(
        parseResponsive(this.responsiveAxis),
        width,
        normalizeAxis,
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
      ) ??
      normalizeGap(this.gap) ??
      DENSITY_GAP[this.getDensity()] ??
      DEFAULT_GAP
    );
  }

  /** True when `gap` is set to a valid value, so it beats the density default and `--war-stac-gap`. */
  private hasOwnGap(): boolean {
    return (
      normalizeGap(this.gap) !== undefined ||
      pickResponsive(
        parseResponsive(this.responsiveGap),
        this.effectiveWidth(),
        normalizeGap,
      ) !== undefined
    );
  }

  /** CSS value of a gap: an explicit one as is, otherwise `--war-stac-gap` over the density default. */
  private gapValue(gap: string, explicit: boolean): string {
    return explicit
      ? gapCss(gap)
      : `var(--war-stac-gap, ${gapCss(DENSITY_GAP[this.getDensity()])})`;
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
      ) ??
      normalizeAlign(this.align) ??
      'stretch'
    );
  }

  /** Resolved main-axis justification: `center` wins, then `justify`, then `start`. */
  getJustify(): WarStackJustify {
    if (this.center === true) return 'center';
    return normalizeJustify(this.justify) ?? 'start';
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
      : this.windowWidth;
  }

  /** Marks placeholder children that render nothing and emits `war-items-change` when the count changed. */
  private refreshItems(notify = true): void {
    for (const child of this.itemChildren()) {
      const empty = isEmptyItem(child);
      if (empty !== child.hasAttribute('data-war-empty'))
        child.toggleAttribute('data-war-empty', empty);
    }
    this.syncItemSlots();
    const previousCount = this.itemCount;
    const count = this.getItemCount();
    this.itemCount = count;
    this.requestUpdate();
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
    if (changed.has('theme')) this.theme = normalizeTheme(this.theme) ?? 'auto';
    if (changed.has('dividerStyle'))
      this.dividerStyle = normalizeDividerStyle(this.dividerStyle) ?? 'solid';
    if (changed.has('divider')) this.syncItemSlots();
    this.syncThemeAttributes();
  }

  /** True while the stack paints a box (surface or border) and is not unstyled. */
  private get boxed(): boolean {
    return (this.surface === true || this.bordered === true) && !this.unstyled;
  }

  /** CSS for one padding axis: the explicit prop, else the token chain over the density default. */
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

  private radiusValue(): string {
    const rounded = normalizeRounded(this.rounded);
    return rounded ? radiusCss(rounded) : 'var(--war-stac-radius, 0)';
  }

  /** The divider lines and the item slots between them. */
  private renderItems() {
    if (this.divider !== true)
      return html`<slot @slotchange=${() => this.refreshItems()}></slot>`;
    let seen = false;
    const rows = this.itemChildren().map((child, index) => {
      const visible = WarStack.isVisibleItem(child);
      const line = visible && seen;
      if (visible) seen = true;
      return html`${
          line
            ? html`<div
                part="divider"
                class="divider-line"
                aria-hidden="true"
              ></div>`
            : nothing
        }<slot
          name=${`${ITEM_SLOT}${index}`}
          @slotchange=${() => this.refreshItems()}
        ></slot>`;
    });
    return html`${rows}<slot @slotchange=${() => this.refreshItems()}></slot>`;
  }

  private hasSlotted(name: string): boolean {
    return Array.from(this.children).some(
      (child) => child.getAttribute('slot') === name,
    );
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
    const wrapping = this.wrap === true;
    const overflow = this.overflow as WarStackOverflow;
    const classes = [
      'base',
      axis,
      equalMain ? 'equal-main' : '',
      equalCross ? 'equal-cross' : '',
      this.divider === true ? 'divider' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const ratio = normalizeRatio(this.aspectRatio);
    const ownGap = this.hasOwnGap();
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
      'row-gap': this.gapValue(
        gaps.row,
        ownGap || normalizeGap(this.rowGap) !== undefined,
      ),
      'column-gap': this.gapValue(
        gaps.column,
        ownGap || normalizeGap(this.columnGap) !== undefined,
      ),
      overflow: enumOr(overflow, OVERFLOWS, 'visible'),
      'min-inline-size': normalizeLength(this.minWidth) ?? '',
      'max-inline-size': normalizeLength(this.maxWidth) ?? '',
      'min-block-size': normalizeLength(this.minHeight) ?? '',
      'max-block-size': normalizeLength(this.maxHeight) ?? '',
      'aspect-ratio': ratio ?? '',
    };
    const containerClasses = [
      'container',
      this.surface === true ? 'surface' : '',
      this.bordered === true ? 'bordered' : '',
      this.unstyled === true ? 'unstyled' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const containerStyles: Record<string, string> = {
      '--stac-pad-inline': this.paddingValue('inline'),
      '--stac-pad-block': this.paddingValue('block'),
      '--stac-radius': this.radiusValue(),
      '--stac-section-gap': styles['row-gap'] ?? '0',
      '--stac-divider-style':
        normalizeDividerStyle(this.dividerStyle) ?? 'solid',
    };
    return html`<div
      part="container"
      class=${containerClasses}
      style=${styleMap(containerStyles)}
    >
      <div part="header" class="header" ?hidden=${!this.hasSlotted('header')}>
        <slot name="header" @slotchange=${() => this.refreshItems()}></slot>
      </div>
      <div part="base" class=${classes} style=${styleMap(styles)}>
        ${this.renderItems()}
      </div>
      <div part="footer" class="footer" ?hidden=${!this.hasSlotted('footer')}>
        <slot name="footer" @slotchange=${() => this.refreshItems()}></slot>
      </div>
    </div>`;
  }
}

defineWarElement('stack', WarStack);

declare global {
  interface HTMLElementTagNameMap {
    'war-stack': WarStack;
  }
}
