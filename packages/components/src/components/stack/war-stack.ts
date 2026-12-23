import 'lit';
import '../../base/war-ui-config.js';
import { registerStackLocale, type WarStackStrings } from './stack-i18n.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { defineFeatures } from '../../base/features.js';
import { stackContainerStyles } from './stack-container-styles.js';
import { stackDividerStyles } from './stack-divider-styles.js';
import { stackHostStyles } from './stack-host-styles.js';
import { stackItemStyles } from './stack-item-styles.js';
import { stackThemeStyles } from './stack-theme-styles.js';
import { stackVariantStyles } from './stack-variant-styles.js';
import { DIVIDER_INSETS, STACK_VARIANTS, type WarStackDividerInset, type WarStackItemsChangeDetail, type WarStackVariant } from './stack-types.js';
import { WarStackBaseRender } from './stack-base-render.js';
import { getStackHost } from './stack-host.js';

export { DIVIDER_INSETS, STACK_VARIANTS };
export type { WarStackDividerInset, WarStackItemsChangeDetail, WarStackVariant };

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
 * @cssprop --war-stac-focus-color - Focus ring colour of elements inside the stack's shadow tree.
 * @cssprop --war-stack-divider-color - Colour of the dividers (default `currentColor`).
 */
export class WarStack extends WarStackBaseRender {
  /** Loaded when `rovingFocus` is set; `stack/full` loads all. */
  static override features = defineFeatures({
    dividers: {
      props: { divider: false, variant: 'plain' },
      load: () => import('./features/dividers.js'),
    },
    container: {
      props: { responsiveBasis: 'viewport' },
      load: () => import('./features/container.js'),
    },
    roving: {
      props: { rovingFocus: false },
      load: () => import('./features/roving-focus.js'),
    },
  });

  /** Adds or extends the strings of a language for every stack. */
  static registerLocale(
    code: string,
    dictionary: Partial<WarStackStrings>,
  ): void {
    registerStackLocale(code, dictionary);
  }

  static override styles = [
    WarElement.styles,
    stackHostStyles,
    stackItemStyles,
    stackVariantStyles,
    stackDividerStyles,
    stackContainerStyles,
    stackThemeStyles,
  ];

  /** Marks the private state ready once the element is constructed. */
  constructor() {
    super();
    getStackHost(this).ready = true;
  }
}

defineWarElement('stack', WarStack);

declare global {
  interface HTMLElementTagNameMap {
    'war-stack': WarStack;
  }
}
