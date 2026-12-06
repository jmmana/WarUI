import {
  css,
  html,
  nothing,
  unsafeCSS,
  type PropertyDeclaration,
  type PropertyValues,
} from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import {
  detectDirection,
  resolveDirection,
  resolveLocale,
} from '@warlockcode/warui-core';
import { devWarn, WarUITestMode } from '../../base/dev-warn.js';
import {
  focusableItems,
  rovingTarget,
  syncRovingTabindex,
  usesArrowKeys,
} from './stack-a11y.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  formatStackCount,
  registerStackLocale,
  resolveStackStrings,
  stackCountText,
  subscribeStackLocales,
  type WarStackI18n,
  type WarStackStrings,
} from './stack-i18n.js';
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
  normalizeJustify,
  normalizeAxis,
  normalizeBoolean,
  normalizeDensity,
  normalizeDividerStyle,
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
  resolveBreakpoints,
  type WarStackAlign,
  type WarStackAlignContent,
  type WarStackAxis,
  type WarStackBreakpoints,
  type WarStackDensity,
  type WarStackEqualize,
  type WarStackJustify,
  type WarStackOverflow,
  type WarStackTheme,
} from './stack-geometry.js';
import { stackDividerFlags } from '../divider/divider-contexts.js';

const DEFAULT_GAP = 'md';
const ROLES = ['group', 'list', 'region'] as const;

/** Development diagnostics are never reported when `NODE_ENV` is `production`. */
function notProduction(): boolean {
  const env = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process?.env;
  return env?.['NODE_ENV'] !== 'production';
}

const trueByDefault = {
  fromAttribute: (value: string | null): boolean =>
    value === null || value.trim().toLowerCase() !== 'false',
  toAttribute: (value: boolean): string => String(value),
};
const DEFAULT_DENSITY: WarStackDensity = 'comfortable';

type ResolvedTheme = Exclude<WarStackTheme, 'auto'>;
type ThemeColors = Record<string, string>;
const themeColors = (name: ResolvedTheme): ThemeColors => themes[name];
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
 * @attr {boolean} scrollable - Makes the stack keyboard-scrollable (`tabindex="0"` and `overflow: auto` when `overflow` is `visible`) and scrolls focused children into view (default false).
 * @attr {boolean} respect-reduced-motion - Collapses layout/gap/visibility transitions to `0ms` under `prefers-reduced-motion: reduce` (default true).
 * @attr {boolean} animated - Enables subtle transitions for gap and surface changes; `false` forces instant `0ms` updates (default true).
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
 * @attr {boolean} isolate-bidi - Isolates each item (`unicode-bidi: isolate`) so mixed-script text never distorts the neighbouring items (default true); `isolate-bidi="false"` turns it off.
 * @attr {string} locale - BCP 47 tag for the built-in strings and number formats. Order: `locale`, `i18n.locale`, `WarUIConfig.locale`, the nearest `lang` ancestor, `en`. Regional tags use their base dictionary (`es-MX` uses `es`, `zh-TW` uses Traditional Chinese); unknown tags use English. Changes of `lang` and `dir` on the page are observed while mounted and never touch the children, so values and focus stay.
 * @prop {WarStackI18n} i18n - Partial override of the strings (`empty`, `groupLabel`, `countOther`, `countOne`, `countZero`, `countTwo`, `countFew`, `countMany`; `{count}` is the formatted number). Keys left out keep the built-in text. `WarStack.registerLocale(code, dictionary)` adds a language for every stack.
 * @attr {boolean} announce-count-changes - Adds a polite `aria-live` status with the localized item count (`getCountText()`); it updates when items change and when the locale changes.
 * @attr {string} aria-role - `group | list | region` gives the stack that role on its inner container (default none: no role). `list` marks children without a role as `listitem`; a `region` without a name has no role.
 * @attr {string} aria-label - Accessible name of the role; give it in the active language. Without one, `i18n.groupLabel` is used when set.
 * @attr {string} aria-labelledby - Space-separated ids (in the same document or shadow root) whose text names the role; `aria-label` wins.
 * @attr {boolean} roving-focus - Arrow keys move focus between the focusable items (Home and End jump to the ends, disabled items are skipped, focus wraps). Arrows follow the visual direction: in `rtl` and on `*-reverse` axes the forward key flips. Tab order is untouched, so focus is never trapped; text fields keep their arrow keys.
 * @cssprop --war-stac-font-family - Font stack of the stack; the default covers Latin, Arabic, Hebrew, CJK, Cyrillic and Indic scripts with system fonts only, so nothing is downloaded. Falls back to `--war-font-family`.
 * @cssprop --war-stack-line-height - Line height of the items (default 1.5; keep it at 1.4 or more for tall scripts).
 * @fires {CustomEvent<{ count: number; previousCount: number }>} war-items-change - The number of visible items changed after children were added, removed or reordered.
 * A direct child with `data-war-sticky="start"` or `"end"` stays pinned to the
 * start or end of a scrolling stack (`max-height` with `overflow="auto"`).
 * @slot - The stacked items.
 * @slot header - Optional header above the items; collapses when empty.
 * @slot footer - Optional footer below the items; collapses when empty.
 * @csspart container - The framed box around header, items and footer (surface, border, radius, padding).
 * @csspart base - The flex container of the items.
 * @csspart status - The live count status (only with `announce-count-changes`).
 * @cssprop --war-stac-gap - Gap between items; used when `gap` is not set (default follows the density).
 * @cssprop --war-stac-padding - Padding of the box (default `0`, or the density padding with `surface` or `bordered`).
 * @cssprop --war-stac-padding-inline - Inline padding; falls back to `--war-stac-padding`.
 * @cssprop --war-stac-padding-block - Block padding; falls back to `--war-stac-padding`.
 * @cssprop --war-stac-surface-bg - Surface background (default a subtle tint of `--war-color-surface`).
 * @cssprop --war-stac-border-color - Border colour (default `--war-color-border`).
 * @cssprop --war-stac-border-width - Border width (default `--war-border-width`).
 * @cssprop --war-stac-radius - Border radius; used when `rounded` is not set.
 * @cssprop --war-stac-focus-ring-color - Focus ring colour for the stack container and slotted focusable items (falls back to `--war-stac-focus-color`, then `--war-focus-ring-color`).
 * @cssprop --war-stac-focus-color - Focus ring colour alias of `--war-stac-focus-ring-color`.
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
    scrollable: { converter: flag, reflect: true },
    respectReducedMotion: {
      converter: trueByDefault,
      attribute: 'respect-reduced-motion',
    },
    animated: { converter: trueByDefault, attribute: 'animated' },
    reducedMotion: { state: true },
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
    localeStamp: { state: true },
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
      :host(:focus-visible),
      .container:focus-visible,
      .base:focus-visible,
      ::slotted(:focus-visible) {
        outline: var(--war-focus-ring-width, var(--war-focus-width, 2px)) solid
          var(--war-stac-focus-ring-color, var(--war-stac-focus-color, var(--war-focus-ring-color, var(--stac-focus))));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      .base:focus-visible {
        outline-offset: -2px;
      }
      .base[data-scrollable] {
        scroll-padding: 4px;
      }
      .live {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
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
      .base[data-dstyle='dashed'] .rule,
      .base[data-dstyle='dotted'] .rule {
        background-color: transparent;
        --_c: var(
          --war-stac-divider-color,
          var(
            --war-stack-divider-color,
            var(--war-color-border-subtle, currentColor)
          )
        );
        --_seg: 6px 10px;
      }
      .base[data-dstyle='dotted'] .rule {
        --_seg: 2px 4px;
      }
      .base[data-dstyle='dashed'] .rule.h,
      .base[data-dstyle='dotted'] .rule.h {
        background-image: repeating-linear-gradient(
          to right,
          var(--_c) 0 var(--_dash, 6px),
          transparent var(--_dash, 6px) var(--_period, 10px)
        );
      }
      .base[data-dstyle='dashed'] .rule.v,
      .base[data-dstyle='dotted'] .rule.v {
        background-image: repeating-linear-gradient(
          to bottom,
          var(--_c) 0 var(--_dash, 6px),
          transparent var(--_dash, 6px) var(--_period, 10px)
        );
      }
      .base[data-dstyle='dotted'] .rule {
        --_dash: 2px;
        --_period: 4px;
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
      }
      .header[hidden],
      .footer[hidden] {
        display: none;
      }
      .container,
      .base,
      .rule {
        transition-property:
          gap, row-gap, column-gap, background-color, border-color, opacity;
        transition-duration: var(
          --_stac-duration,
          var(--war-stac-transition-duration, 150ms)
        );
        transition-timing-function: ease;
      }
      :host([data-motion='reduce']) .container,
      :host([data-motion='reduce']) .base,
      :host([data-motion='reduce']) .rule,
      :host([data-motion='reduce']) ::slotted(*) {
        --_stac-duration: 0ms;
        transition-duration: 0ms;
        animation-duration: 0ms;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([respect-reduced-motion='false'])) .container,
        :host(:not([respect-reduced-motion='false'])) .base,
        :host(:not([respect-reduced-motion='false'])) .rule,
        :host(:not([respect-reduced-motion='false'])) ::slotted(*) {
          --_stac-duration: 0ms;
          transition-duration: 0ms;
          animation-duration: 0ms;
        }
      }
      @media (pointer: coarse) {
        :host([gap='xs']) .base {
          row-gap: var(--war-space-sm, 0.5rem) !important;
          column-gap: var(--war-space-sm, 0.5rem) !important;
        }
        :host([variant='toolbar']) ::slotted(button),
        :host([variant='toolbar']) ::slotted(a[href]),
        :host([roving-focus]) ::slotted(button),
        :host([roving-focus]) ::slotted(a[href]) {
          min-block-size: 44px;
          min-inline-size: 44px;
        }
        .base {
          --war-stac-touch-gap: var(--war-space-md, 0.75rem);
          --war-stac-touch-target: 44px;
        }
      }
      :host([unstyled]) .rule {
        background-color: transparent;
        background-image: none;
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
        .container.bordered:not(.unstyled) {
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
      @media (forced-colors: active) {
        .container.surface:not(.unstyled) {
          background: Canvas;
          color: CanvasText;
        }
        .container.bordered:not(.unstyled),
        :host([variant='card']:not([unstyled])) {
          border-color: ButtonBorder;
        }
        .rule,
        .base[data-dstyle='dashed'] .rule,
        .base[data-dstyle='dotted'] .rule {
          background-color: ButtonBorder;
          background-image: none;
          forced-color-adjust: none;
        }
        ::slotted([disabled]) {
          color: GrayText;
        }
        :host(:focus-visible),
        .container:focus-visible,
        .base:focus-visible,
        ::slotted(:focus-visible) {
          outline-color: Highlight;
        }
      }
    `,
    css`
      :host {
        --stac-surface: var(--war-color-surface, Canvas);
        --stac-border: var(--war-color-border, currentColor);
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
  declare scrollable: boolean;
  declare respectReducedMotion: boolean;
  declare animated: boolean;
  declare private reducedMotion: boolean;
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
  declare private localeStamp: number;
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
  private warnedRoleKey: string | null = null;
  private warnedRovingEmpty = false;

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
    this.scrollable = false;
    this.respectReducedMotion = true;
    this.animated = true;
    this.reducedMotion = false;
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
    this.localeStamp = 0;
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
    if (changed.has('isolateBidi'))
      this.toggleAttribute('data-war-no-isolate', this.isolateBidi === false);
    // The first render is covered by connectedCallback; only later changes refresh.
    if (
      changed.get('ariaRole') !== undefined ||
      changed.get('isolateBidi') !== undefined
    )
      this.refreshItems(false);
    if (changed.has('rovingFocus')) {
      syncRovingTabindex(this, this.rovingFocus);
    }
    if (this.isConnected && this.responsiveBasis !== this.observedBasis)
      this.observeContainer();
    this.markDividers();
    this.measureDividers();
    this.observeLayout();
    this.runDevA11yChecks();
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
    this.addEventListener('focusin', this.onFocusin);
    this.disposables.add(() =>
      this.removeEventListener('focusin', this.onFocusin),
    );
    this.syncThemeAttributes();
    this.syncMotionAttribute();
    const view = this.ownerDocument.defaultView;
    this.observeContainer();
    if (!view) return;
    const motion = view.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (motion) {
      this.reducedMotion = Boolean(motion.matches);
      this.syncMotionAttribute();
      if (motion.addEventListener) {
        const onMotion = (event: MediaQueryListEvent): void => {
          this.reducedMotion = event.matches;
        };
        motion.addEventListener('change', onMotion);
        this.disposables.add(() =>
          motion.removeEventListener('change', onMotion),
        );
      }
    }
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

  /** True when `gap` (or a responsive gap) is valid, so it beats the density default and `--war-stac-gap`. */
  private hasOwnGap(): boolean {
    return (
      normalizeGap(this.preset<string | number | null>('gap', this.gap)) !==
        undefined ||
      pickResponsive(
        parseResponsive(this.responsiveGap),
        this.effectiveWidth(),
        normalizeGap,
        this.getBreakpoints(),
      ) !== undefined
    );
  }

  /** CSS value of a gap: an explicit one as is, otherwise `--war-stac-gap` over the density default. */
  private gapValue(gap: string, explicit: boolean): string {
    return explicit
      ? gapCss(gap)
      : `var(--war-stac-gap, ${gapCss(DENSITY_GAP[this.getDensity()])})`;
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

  private hasSlotted(name: string): boolean {
    return Array.from(this.children).some(
      (child) => child.getAttribute('slot') === name,
    );
  }

  get resolvedLocale(): string {
    const config = WarUIConfig.get();
    return resolveLocale(this.locale, this.i18n?.locale, [
      config.locale ?? '',
      closestAttribute(this, 'lang') ?? '',
    ]);
  }

  /** Writing direction the stack follows: `ltr` or `rtl`. `dir="auto"` reads the first strong letter of the text, then the locale script. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const value = closestAttribute(this, 'dir', (text) =>
      ['ltr', 'rtl', 'auto'].includes(text.toLowerCase()),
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

  /** True when layout/gap/visibility transitions collapse to `0ms`. */
  get motionReduced(): boolean {
    return (
      !this.animated ||
      WarUITestMode.instantTransitions ||
      (this.respectReducedMotion && this.reducedMotion)
    );
  }

  private syncMotionAttribute(): void {
    if (this.motionReduced) this.setAttribute('data-motion', 'reduce');
    else this.removeAttribute('data-motion');
  }

  /** Moves keyboard focus to the first focusable item inside the stack. */
  focusFirst(): HTMLElement | null {
    const items = focusableItems(this);
    const first = items[0] ?? null;
    if (first) {
      if (this.rovingFocus) syncRovingTabindex(this, true, first);
      first.focus();
    }
    return first;
  }

  /** Moves keyboard focus to the last focusable item inside the stack. */
  focusLast(): HTMLElement | null {
    const items = focusableItems(this);
    const last = items[items.length - 1] ?? null;
    if (last) {
      if (this.rovingFocus) syncRovingTabindex(this, true, last);
      last.focus();
    }
    return last;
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
        .map(
          (id) =>
            (
              root.getElementById?.(id) ?? this.ownerDocument.getElementById(id)
            )?.textContent?.trim() ?? '',
        )
        .filter(Boolean)
        .join(' ');
    }
    if (!label) label = this.getStrings().groupLabel.trim();
    if (!label) {
      return { role: role === 'region' ? undefined : role, label: undefined };
    }
    return { role, label };
  }

  private runDevA11yChecks(): void {
    if (!notProduction()) return;
    const role = enumOr(
      String(this.ariaRole ?? '')
        .trim()
        .toLowerCase(),
      ROLES,
      undefined,
    );
    if (role) {
      const { label } = this.getAccessibility();
      if (!label) {
        if (this.warnedRoleKey !== role) {
          this.warnedRoleKey = role;
          devWarn(
            'war-stack',
            `aria-role="${role}" needs an aria-label or aria-labelledby.`,
          );
        }
      } else {
        this.warnedRoleKey = null;
      }
    } else {
      this.warnedRoleKey = null;
    }

    if (this.rovingFocus) {
      const items = focusableItems(this).filter(
        (item) => item.closest('war-stack') === this,
      );
      if (items.length === 0) {
        if (!this.warnedRovingEmpty) {
          this.warnedRovingEmpty = true;
          devWarn(
            'war-stack',
            'roving-focus is enabled without any focusable child items.',
          );
        }
      } else {
        this.warnedRovingEmpty = false;
      }
    } else {
      this.warnedRovingEmpty = false;
    }
  }

  private readonly onFocusin = (event: FocusEvent): void => {
    const target = event.target as Element | null;
    if (!target) return;
    if (this.rovingFocus && target.closest?.('war-stack') === this) {
      const items = focusableItems(this).filter(
        (item) => item.closest('war-stack') === this,
      );
      const matched = items.find(
        (item) => item === target || item.contains(target),
      );
      if (matched) syncRovingTabindex(this, true, matched);
    }
    const overflow = enumOr(this.overflow, OVERFLOWS, 'visible');
    const scrollable =
      this.scrollable || overflow === 'auto' || overflow === 'scroll';
    if (
      scrollable &&
      target !== this &&
      target.closest?.('war-stack') === this &&
      typeof (target as HTMLElement).scrollIntoView === 'function'
    ) {
      (target as HTMLElement).scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        behavior: this.motionReduced ? 'auto' : 'smooth',
      });
    }
  };

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (!this.rovingFocus || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as Element | null;
    if (!target?.closest || target.closest('war-stack') !== this) return;
    if (usesArrowKeys(target)) return;
    const items = focusableItems(this).filter(
      (item) => item.closest('war-stack') === this,
    );
    const current = items.findIndex(
      (item) => item === target || item.contains(target),
    );
    if (current < 0) return;
    const axis = this.getAxis();
    const next = rovingTarget(event.key, current, items.length, {
      rtl: this.resolvedDirection === 'rtl',
      reversed: axis.endsWith('reverse'),
    });
    if (next === null) return;
    event.preventDefault();
    const destination = items[next];
    if (destination) {
      syncRovingTabindex(this, true, destination);
      destination.focus();
    }
  };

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
      DENSITY_GAP[this.getDensity()] ??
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
    this.markDividers();
    if (this.rovingFocus) syncRovingTabindex(this, true);
    const previousCount = this.itemCount;
    const count = this.getItemCount();
    this.itemCount = count;
    this.requestUpdate();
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
    if (changed.has('theme')) this.theme = normalizeTheme(this.theme) ?? 'auto';
    if (changed.has('dividerStyle'))
      this.dividerStyle = normalizeDividerStyle(this.dividerStyle) ?? 'solid';
    this.syncThemeAttributes();
    this.syncMotionAttribute();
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
    const overflow = enumOr(this.overflow as WarStackOverflow, OVERFLOWS, 'visible');
    const effectiveOverflow =
      this.scrollable && overflow === 'visible' ? 'auto' : overflow;
    const isScrollable =
      this.scrollable ||
      effectiveOverflow === 'auto' ||
      effectiveOverflow === 'scroll';
    const classes = [
      'base',
      axis,
      equalMain ? 'equal-main' : '',
      equalCross ? 'equal-cross' : '',
      this.hasDivider() ? 'divider' : '',
      wrapping ? 'wrap' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const ratio = normalizeRatio(this.aspectRatio);
    const ownGap = this.hasOwnGap();
    const { role, label } = this.getAccessibility();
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
      overflow: effectiveOverflow,
      'min-inline-size': normalizeLength(this.minWidth) ?? '',
      'max-inline-size': normalizeLength(this.maxWidth) ?? '',
      'min-block-size': normalizeLength(this.minHeight) ?? '',
      'max-block-size': normalizeLength(this.maxHeight) ?? '',
      'aspect-ratio': ratio ?? '',
    };
    const orientation = horizontal ? 'v' : 'h';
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
      <div
        part="base"
        class=${classes}
        data-inset=${this.getDividerInset()}
        data-dstyle=${normalizeDividerStyle(this.dividerStyle) ?? 'solid'}
        ?data-scrollable=${isScrollable}
        tabindex=${this.scrollable ? '0' : nothing}
        style=${styleMap(styles)}
        role=${role ?? nothing}
        aria-label=${label ?? nothing}
        lang=${this.locale?.trim() || nothing}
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
      </div>
      <div part="footer" class="footer" ?hidden=${!this.hasSlotted('footer')}>
        <slot name="footer" @slotchange=${() => this.refreshItems()}></slot>
      </div>
      ${
        this.announceCountChanges
          ? html`<div
              class="live"
              part="status"
              role="status"
              aria-live="polite"
              aria-atomic="true"
              lang=${this.resolvedLocale}
            >
              ${this.getCountText(this.itemCount)}
            </div>`
          : nothing
      }
    </div>`;
  }
}

defineWarElement('stack', WarStack);

declare global {
  interface HTMLElementTagNameMap {
    'war-stack': WarStack;
  }
}
