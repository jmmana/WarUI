import type { VirtualElement } from '@floating-ui/dom';
import { css, html, nothing, type PropertyValues } from 'lit';
import { defineFeatures, loadFeature } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { Messages } from '@warlockcode/warui-core';
import { CollapseText } from '../collapse/collapse-locale.js';
import {
  TOOLTIP_BIDI,
  TOOLTIP_PSEUDO,
  TOOLTIP_WRITING_MODES,
  arrowMove,
  explicitDirection as resolveExplicit,
  inheritedDirection,
  languageName,
  parseNumber,
  pluralCategory,
  scriptLineHeight,
  sortLabels,
  stepTarget,
  templateText,
  tooltipLocaleStyles,
  tooltipShownText,
  tooltipValueText,
  validLocale,
  validTemplate,
  withNumbering,
} from './tooltip-locale.js';
import {
  composedParent,
  isComposedAncestor,
  isWarm,
  milliseconds,
  resolveTooltipElement,
  warmGroup,
} from './tooltip-geometry.js';

import {
  tooltipAncestor,
  type WarTooltipChartPoint,
  type WarTooltipDefaults,
  type WarTooltipPositionDetail,
} from './tooltip-integration.js';
import { WarTooltipProvider } from './war-tooltip-provider.js';

import {
  accessibleName,
  brief,
  groupMembers,
  isTooltipDev,
  type TooltipSnapshot,
  type WarTooltipDescription,
  type WarTooltipItem,
  type WarTooltipKey,
  type WarTooltipKeyboardAlternative,
} from './tooltip-accessibility.js';
import type * as Theming from './features/theming.js';
import { tooltipAppearanceStyles } from './tooltip-appearance.js';
import { TooltipLoading } from './tooltip-loading.js';
import { defaultTrue, virtualReference } from './tooltip-placement.js';
import { TooltipPosition } from './tooltip-position.js';
import {
  TooltipReliability,
  tooltipReliabilityStyles,
  type WarTooltipDiagnostics,
  type WarTooltipLogEntry,
} from './tooltip-reliability.js';
import { tooltipSurfaceStyles } from './tooltip-surface.js';
import {
  TooltipThemeController,
  tooltipThemeStyles,
  type TooltipPaletteReport,
} from './tooltip-theme.js';
import type { ContrastCheck } from '@warlockcode/warui-themes';
import { en as tooltipEnglish } from '@warlockcode/warui-core/i18n/messages/tooltip';
import { en as tooltipIntegrationEnglish } from '@warlockcode/warui-core/i18n/messages/tooltip-integration';
import { en as tooltipLocaleEnglish } from '@warlockcode/warui-core/i18n/messages/tooltip-locale';
import { registerMessages } from '../../base/messages.js';

registerMessages('tooltip', 'en', tooltipEnglish);
registerMessages('tooltip-integration', 'en', tooltipIntegrationEnglish);
registerMessages('tooltip-locale', 'en', tooltipLocaleEnglish);

export type {
  WarTooltipRectangle,
  WarTooltipVirtualAnchor,
} from './tooltip-placement.js';
export type { WarTooltipPoint } from './tooltip-geometry.js';

export type WarTooltipCause =
  | 'property'
  | 'api'
  | 'hover'
  | 'focus'
  | 'click'
  | 'touch'
  | 'longpress'
  | 'escape'
  | 'outside'
  | 'scroll'
  | 'activation'
  | 'truncation'
  | 'target'
  | 'collision';

export interface WarTooltipVisibilityDetail {
  open: boolean;
  cause: WarTooltipCause;
  target: HTMLElement | null;
}

export interface WarTooltipStats {
  opens: number;
  byCause: Partial<Record<WarTooltipCause, number>>;
}

export interface WarTooltipInteractionDetail {
  cause: WarTooltipCause;
  opens: number;
}

export interface WarTooltipState {
  open: boolean;
  requestedOpen: boolean;
  content: string;
  target: HTMLElement | null;
  position: WarTooltipPositionDetail | null;
  dataState: 'ready' | 'loading' | 'empty' | 'invalid' | 'partial';
  paused: boolean;
  compact: boolean;
  materialised: boolean;
  summary: {
    total: number;
    shown: number;
    hidden: number;
    invalid: number;
    method: 'none' | 'head' | 'stride' | 'extremes';
  } | null;
  error: {
    source: 'renderer' | 'template' | 'formatter' | 'loader' | 'handler';
    message: string;
    count: number;
    tripped: boolean;
  } | null;
}

export type WarTooltipType = WarTooltip['type'];
export type WarTooltipFormat = WarTooltip['format'];

export interface WarTooltipRule {
  key: string;
  value: string | number | boolean;
  content: string;
}

interface TouchPress {
  id: number;
  x: number;
  y: number;
  opened: boolean;
}

const defaultTriggers = 'hover focus';
const defaultDismissal = 'escape outside';
const positioningProperties = [
  'anchor',
  'target',
  'placement',
  'logical',
  'flip',
  'shift',
  'padding',
  'fallbackPlacements',
  'gap',
  'offset',
  'arrow',
  'arrowSize',
  'arrowShape',
  'arrowOffset',
  'followCursor',
  'boundary',
  'container',
  'virtualAnchor',
  'matchWidth',
  'maxWidth',
  'avoid',
  'stacking',
  'autoUpdate',
  'size',
  'density',
  'variant',
  'textAlign',
  'opacity',
  'blurRadius',
  'zIndex',
  'skeleton',
] as const;
const disabledControl = ':disabled, [aria-disabled="true"]';
let descriptionId = 0;

function words(value: string, fallback: string): Set<string> {
  return new Set(
    (typeof value === 'string' ? value : fallback).trim().split(/[\s,]+/),
  );
}

function formatShortcut(value: string): string {
  if (!value) return '';
  const platform = globalThis.navigator?.platform ?? '';
  const modifier = /Mac|iPhone|iPad/i.test(platform) ? '⌘' : 'Ctrl';
  return value
    .split('+')
    .map((part) => {
      const key = part.trim();
      if (/^(mod|cmd|command)$/i.test(key)) return modifier;
      if (/^(ctrl|control)$/i.test(key)) return 'Ctrl';
      if (/^(alt|option)$/i.test(key))
        return /Mac|iPhone|iPad/i.test(platform) ? '⌥' : 'Alt';
      if (/^shift$/i.test(key)) return 'Shift';
      return key.length === 1 ? key.toUpperCase() : key;
    })
    .join(' + ');
}

/**
 * Nonmodal tooltip with pointer, keyboard, touch and programmatic triggers.
 * @tag war-tooltip
 * @slot - Trigger element.
 * @slot content - Plain or rich tooltip content; interactive content requires `interactive`.
 * @slot actions - Labelled actions shown when `interactive` is enabled.
 * @slot icon - Decorative icon replacing the default severity icon.
 * @slot print - Authored text for static print or script-free output.
 * @csspart trigger - Trigger wrapper, optionally keyboard-focusable for a disabled child.
 * @csspart tooltip - Visible tooltip in the component layer.
 * @csspart bubble - Alias of the tooltip surface for styling.
 * @csspart title - Heading for title and severity.
 * @csspart icon - Decorative icon container.
 * @csspart skeleton - Decoratively reserved loading lines.
 * @csspart print-hints - Wrapper of the authored static print content.
 * @csspart arrow - Decorative pointer.
 * @csspart text-alternative - Text form of the trigger and tip, shown or exposed only to assistive technology.
 * @csspart announcer - Polite live region for announcements and change summaries.
 * @cssprop --war-tooltip-focus-color - Focus ring colour of the tip controls.
 * @cssprop --war-tooltip-touch-target - Minimum size of tip controls with comfortable touch targets.
 * @cssprop --war-tooltip-gap - Default gap, any CSS length.
 * @cssprop --war-tooltip-offset - Default cross-axis offset, any CSS length.
 * @cssprop --war-tooltip-background - Tooltip surface colour.
 * @cssprop --war-tooltip-color - Tooltip text colour.
 * @cssprop --war-tooltip-max-width - Tooltip inline-size limit.
 * @cssprop --war-tooltip-font-size - Scalable text size.
 * @cssprop --war-tooltip-padding-block - Block-axis surface padding.
 * @cssprop --war-tooltip-padding-inline - Inline-axis surface padding.
 * @cssprop --war-tooltip-border-color - Surface border and arrow outline.
 * @cssprop --war-tooltip-border-width - Surface border thickness.
 * @cssprop --war-tooltip-radius - Surface corner radius.
 * @cssprop --war-tooltip-shadow - Surface box shadow.
 * @cssprop --war-tooltip-arrow-border-color - Optional arrow outline override.
 * @cssprop --war-tooltip-opacity - Backdrop opacity between 0.92 and 1.
 * @cssprop --war-tooltip-blur - Background blur radius.
 * @cssprop --war-tooltip-z-index - Layer for local and portaled tooltips.
 * @cssprop --war-tooltip-label-height - Minimum height of a compact label.
 * @cssprop --war-tooltip-skeleton-inline-size - Reserved placeholder width.
 * @cssprop --war-tooltip-skeleton-block-size - Reserved placeholder height.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-before-show - Cancelable event before display.
 * @csspart field-help - Focusable help button in the field pattern.
 * @csspart debug - Optional visual placement state.
 * @csspart header - Custom header region (`slot="header"`).
 * @csspart shortcut - Keyboard shortcut hint.
 * @csspart image - Media preview.
 * @csspart content - Tooltip text and `content` slot.
 * @csspart status - Polite loading or status message.
 * @csspart error - Alert shown when async content fails.
 * @csspart more - Show-more button.
 * @csspart actions - Actions region.
 * @csspart empty - Region of the `empty` slot, shown while there is no content.
 * @slot header - Custom header placed above the content; its text joins the description.
 * @slot empty - Shown, and allowed to open the tooltip, while there is no other content.
 * @attr {string} theme - `auto` (default), `light`, `dark` or `high-contrast`. `auto` follows the nearest `data-war-theme`, `data-theme` or `.dark` region, then the system. Sets `data-war-theme` on the host so colours switch in pure CSS.
 * @attr {string} density - `compact`, `comfortable`, `spacious` or `normal` (default), which inherits the nearest `data-war-density` region. Buttons keep `--war-tooltip-min-target-size`.
 * @attr {boolean} unstyled - Drops the default skin (fill, border, radius, shadow); behaviour stays. Explicit `--war-tooltip-*` tokens still apply.
 * @attr {string} palette - `blues`, `orange-blue`, `okabe-ito` or `brand`; sets the accent of the border and the trigger underline.
 * @attr {string} brand - A `#hex` colour or JSON `{color, radius, font, scheme}`; builds a full theme with contrast checks.
 * @attr {number} font-scale - Scales the `--war-font-size-*` tokens between 0.5 and 3 (rem based).
 * @fires {CustomEvent<{x:number;y:number;placement:string;middleware:readonly string[]}>} war-position - Committed coordinates and middleware.
 * @fires {CustomEvent<{content:string;previous:string}>} war-content-change - Plain accessible content changed.
 * @fires {CustomEvent<{cause:string;opens:number}>} war-interaction - Local usage report when interaction is enabled.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-show - Tooltip shown.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-before-hide - Cancelable event before hiding.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-hide - Tooltip hidden.
 * @fires {CustomEvent<{open:boolean;cause:string;target:HTMLElement|null}>} war-open-request - Controlled state request.
 * @fires {CustomEvent<{locale:string;previous:string;direction:'ltr'|'rtl'}>} war-locale-change - The language or direction changed; state and focus are kept.
 */
export class WarTooltip extends WarElement {
  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    chart: {
      props: {
        chartPoints: [],
        maxPoints: 10000,
        sampling: 'stride',
        windowing: false,
      },
      load: () => import('./features/chart.js'),
    },
    theming: {
      props: {
        brand: undefined,
        palette: undefined,
        colorScale: null,
        fontScale: undefined,
        tokens: null,
      },
      load: () => import('./features/theming.js'),
    },
  });

  static override properties = {
    trigger: { type: String },
    content: { type: String },
    open: { type: Boolean, reflect: true, noAccessor: true },
    openDelay: { type: Number, attribute: 'open-delay', noAccessor: true },
    closeDelay: { type: Number, attribute: 'close-delay', noAccessor: true },
    longPressDelay: { type: Number, attribute: 'long-press-delay' },
    focusVisibleOnly: { type: Boolean, attribute: 'focus-visible-only' },
    controlled: { type: Boolean },
    dismissOn: { type: String, attribute: 'dismiss-on' },
    wrapDisabled: { type: Boolean, attribute: 'wrap-disabled' },
    onlyWhenTruncated: { type: Boolean, attribute: 'only-when-truncated' },
    group: { type: String },
    warmup: { type: Number },
    target: {},
    anchor: { attribute: false },
    placement: { type: String, noAccessor: true },
    logical: { type: Boolean, converter: defaultTrue },
    flip: { type: Boolean, converter: defaultTrue },
    shift: { type: Boolean, converter: defaultTrue },
    padding: { type: Number },
    fallbackPlacements: { type: String, attribute: 'fallback-placements' },
    gap: { type: Number },
    offset: { type: Number },
    arrow: { type: Boolean },
    arrowSize: { type: Number, attribute: 'arrow-size' },
    arrowShape: { type: String, attribute: 'arrow-shape' },
    arrowOffset: { type: Number, attribute: 'arrow-offset' },
    followCursor: { type: Boolean, attribute: 'follow-cursor' },
    cursorSmoothing: { type: Number, attribute: 'cursor-smoothing' },
    boundary: {},
    container: {},
    virtualAnchor: { attribute: false },
    matchWidth: { type: String, attribute: 'match-width' },
    maxWidth: { attribute: 'max-width', noAccessor: true },
    avoid: {},
    stacking: { type: String },
    animation: { type: String },
    duration: { type: Number },
    easing: { type: String },
    autoUpdate: {
      type: Boolean,
      converter: defaultTrue,
      attribute: 'auto-update',
    },
    touch: { type: String },
    title: { type: String },
    shortcut: { type: String },
    type: { type: String },
    icon: { type: String },
    interactive: { type: Boolean, reflect: true },
    image: { type: String },
    imageAlt: { type: String, attribute: 'image-alt' },
    loading: { type: Boolean, reflect: true },
    maxLines: { type: Number, attribute: 'max-lines' },
    maxHeight: { type: String, attribute: 'max-height' },
    showMore: { type: Boolean, attribute: 'show-more' },
    value: {
      converter: (text: string | null) =>
        text === null ? Number.NaN : (parseNumber(text) ?? Number.NaN),
    },
    format: { type: String },
    locale: { type: String },
    numberingSystem: { attribute: 'numbering-system' },
    unitSystem: { attribute: 'unit-system' },
    calendar: { type: String },
    timeZone: { attribute: 'time-zone' },
    relativeDate: { type: Boolean, attribute: 'relative-date' },
    bidi: { type: String },
    isolate: { type: Boolean, converter: defaultTrue },
    maxChars: { type: Number, attribute: 'max-chars' },
    abbreviate: { type: Boolean },
    pseudoLocale: { attribute: 'pseudo-locale' },
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    collator: { attribute: false },
    pluralRules: { attribute: false },
    messageFormat: { attribute: false },
    messages: { attribute: false },
    currency: { type: String },
    unit: { type: String },
    rules: { type: String },
    context: { attribute: false },
    cache: { type: Boolean },
    provider: {},
    delegate: {},
    selector: { type: String },
    pattern: { type: String },
    chartPoints: { attribute: false },
    chartTemplate: { attribute: false },
    lines: { type: Number },
    feedbackDuration: { type: Number, attribute: 'feedback-duration' },
    interaction: { type: Boolean },
    progressive: { type: Boolean },
    debug: { type: Boolean },
    size: { type: String },
    density: { type: String },
    theme: { type: String, reflect: true },
    unstyled: { type: Boolean, reflect: true },
    palette: { type: String },
    colorScale: { attribute: false },
    brand: { type: String },
    fontScale: { type: Number, attribute: 'font-scale' },
    tokens: { attribute: false },
    variant: { type: String },
    textAlign: { type: String, attribute: 'text-align' },
    opacity: { type: Number },
    blurRadius: { type: Number, attribute: 'blur' },
    zIndex: { type: Number, attribute: 'z-index' },
    print: { type: String },
    skeleton: { type: Boolean },
    skeletonMinDuration: { type: Number, attribute: 'skeleton-min-duration' },
    accessibleLabel: { type: String, attribute: 'accessible-label' },
    announce: { type: Boolean },
    announceLevel: { type: String, attribute: 'announce-level' },
    textAlternative: { type: String, attribute: 'text-alternative' },
    motion: { type: String },
    touchTargets: { type: String, attribute: 'touch-targets' },
    perf: { type: Boolean },
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { type: String },
    windowing: { type: Boolean },
    animateChanges: {
      type: Boolean,
      converter: defaultTrue,
      attribute: 'animate-changes',
    },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    sharedObservers: {
      type: Boolean,
      converter: defaultTrue,
      attribute: 'shared-observers',
    },
    lazy: { type: Boolean, converter: defaultTrue },
    errorState: { type: String, attribute: 'error-state' },
    renderer: { attribute: false },
    emptyMessage: { type: String, attribute: 'empty-message' },
    invalid: { type: String },
    valueMin: { type: Number, attribute: 'value-min' },
    valueMax: { type: Number, attribute: 'value-max' },
    resizeMode: { type: String, attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    testHooks: {
      type: Boolean,
      converter: defaultTrue,
      attribute: 'test-hooks',
    },
    clock: { attribute: false },
    fixedLocale: { type: String, attribute: 'fixed-locale' },
    diagnosticsPanel: { type: Boolean, attribute: 'diagnostics-panel' },
  };

  static override styles = [
    WarElement.styles,
    tooltipSurfaceStyles,
    tooltipLocaleStyles,
    css`
      :host {
        display: inline;
      }
      [part='trigger'] {
        display: contents;
      }
      [part='trigger'][data-ellipsis] {
        display: inline-block;
        max-inline-size: 100%;
        min-inline-size: 0;
        vertical-align: bottom;
      }
      [data-ellipsis] ::slotted(*) {
        display: block;
        max-inline-size: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [data-ellipsis='multiple'] ::slotted(*) {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: var(--_tip-ellipsis-lines);
        white-space: normal;
      }
      [part='field-help'] {
        margin-inline-start: 0.25em;
        border: 1px solid currentColor;
        border-radius: 50%;
        color: inherit;
        background: transparent;
        font: inherit;
        cursor: pointer;
      }
      [data-tooltip-feedback] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='debug'] {
        display: block;
        font: inherit;
      }
      @media print {
        [part='field-help'],
        [data-tooltip-feedback] {
          position: absolute;
          inline-size: 1px;
          block-size: 1px;
          overflow: hidden;
          clip-path: inset(50%);
          white-space: nowrap;
        }
        [part='debug'] {
          display: none;
        }
        [data-ellipsis] ::slotted(*) {
          display: block;
          white-space: normal;
          overflow: visible;
        }
      }
      [part='trigger'][data-disabled] {
        display: inline-block;
      }
      [part='trigger'][data-disabled] ::slotted([disabled]),
      [part='trigger'][data-disabled] ::slotted([aria-disabled='true']) {
        pointer-events: none;
      }
      [data-header] {
        display: flex;
        align-items: baseline;
        gap: var(--war-space-xs, 0.25rem);
        font-weight: 600;
      }
      [data-image] {
        display: block;
        max-inline-size: 100%;
        block-size: auto;
      }
      [data-content][data-clamped] {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: var(--war-tooltip-max-lines, 4);
        overflow: hidden;
      }
      [data-content][data-scrollable] {
        overflow: auto;
      }
      [data-state],
      [data-error] {
        display: block;
      }
      [data-actions] {
        display: flex;
        gap: var(--war-space-xs, 0.25rem);
      }
      [data-header][hidden],
      [data-state][hidden],
      [data-error][hidden],
      [data-image][hidden] {
        display: none;
      }
      [part='print-hints'] {
        display: none;
      }
      [part='announcer'],
      [part='text-alternative'][data-mode='assistive'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='text-alternative'][hidden] {
        display: none;
      }
      [part='text-alternative'][data-mode='visible'] {
        display: block;
        font-size: var(--war-font-size-sm, 0.875rem);
      }
      [part~='tooltip']:focus-visible,
      [data-more]:focus-visible,
      [part='field-help']:focus-visible,
      ::slotted(:focus-visible) {
        outline: 2px solid
          var(--war-tooltip-focus-color, var(--war-color-primary, Highlight));
        outline-offset: 2px;
      }
      :host(:not([touch-targets='compact'])) [data-more],
      :host(:not([touch-targets='compact'])) [part='field-help'],
      :host(:not([touch-targets='compact'])) [data-actions] ::slotted(*) {
        min-inline-size: var(--war-tooltip-touch-target, 2.75rem);
        min-block-size: var(--war-tooltip-touch-target, 2.75rem);
      }
      :host([motion='reduce']) *,
      :host([motion='reduce']) *::before {
        animation: none !important;
        transition: none !important;
      }
      @media (forced-colors: active) {
        [part~='tooltip']:focus-visible,
        [data-more]:focus-visible,
        [part='field-help']:focus-visible,
        ::slotted(:focus-visible) {
          outline: 2px solid Highlight;
        }
        [data-disabled] {
          color: GrayText;
          border-color: GrayText;
        }
      }
      @media print {
        [part='print-hints'][data-print='static'] {
          display: block;
        }
      }
    `,
    tooltipAppearanceStyles,
    tooltipThemeStyles,
    tooltipReliabilityStyles,
  ];

  /** Space- or comma-separated hover, focus, click, longpress, or manual modes. */
  declare trigger: string;
  /** Plain text override. Otherwise uses the named slot or the full truncated label. */
  declare content: string;
  /** Delay for pointer hover, in milliseconds. */
  /** Hover exit grace period, in milliseconds. */
  /** Minimum stationary touch press, in milliseconds. */
  declare longPressDelay: number;
  /** Restricts the focus trigger to focus-visible interaction. */
  declare focusVisibleOnly: boolean;
  /** Requests user-driven changes for the owner to accept by writing open. */
  declare controlled: boolean;
  /** Space- or comma-separated escape, outside, scroll and activation dismissals. */
  declare dismissOn: string;
  /** Lets the wrapper receive pointer and keyboard events for a disabled slotted control. */
  declare wrapDisabled: boolean;
  /** Displays when the text overflows its trigger box. */
  declare onlyWhenTruncated: boolean;
  /** Name of a group sharing recent hover activity. */
  declare group: string;
  /** Reuse window for the group's instant hover opening, in milliseconds. */
  declare warmup: number;
  /** Trigger element or selector, when the trigger is external. */
  declare target: string | HTMLElement | null;
  /** Optional element or viewport-coordinate anchor for positioning. */
  declare anchor: HTMLElement | { x: number; y: number } | null;
  /** Preferred physical or logical side and optional start/end alignment. */
  /** Align to direction and writing mode. */
  declare logical: boolean;
  /** Use another side when the preferred side overflows. */
  declare flip: boolean;
  /** Move along the boundary edge. */
  declare shift: boolean;
  /** Boundary inset in CSS pixels. */
  declare padding: number;
  /** Ordered fallback placements, separated by spaces or commas. */
  declare fallbackPlacements: string;
  /** Distance along the placement axis, before arrow clearance. */
  declare gap: number | null;
  /** Cross-axis displacement in CSS pixels. */
  declare offset: number | null;
  /** Show a decorative arrow. */
  declare arrow: boolean;
  /** Arrow side length in CSS pixels. */
  declare arrowSize: number;
  /** Arrow silhouette. */
  declare arrowShape: 'triangle' | 'diamond';
  /** Distance from the surface corners. */
  declare arrowOffset: number;
  /** Follow a hover pointer. Keyboard focus uses the element. */
  declare followCursor: boolean;
  /** Pointer smoothing between zero and 0.95. */
  declare cursorSmoothing: number;
  /** Viewport, clipping ancestors, or a boundary element or selector. */
  declare boundary: string | HTMLElement;
  /** Select a viewport, local, or portal container layer. */
  declare container: string | HTMLElement;
  /** Viewport rectangle, Range or union of element bounds. */
  declare virtualAnchor:
    | { x: number; y: number; width?: number; height?: number }
    | Range
    | readonly HTMLElement[]
    | null;
  /** Match the anchor width exactly or as a minimum. */
  declare matchWidth: 'none' | 'exact' | 'minimum';
  /** Maximum width as CSS length or pixels. */
  /** Elements or selector the tooltip should avoid covering. */
  declare avoid: string | readonly HTMLElement[];
  /** Control collisions with earlier tooltips. */
  declare stacking: 'allow' | 'avoid' | 'close-oldest';
  /** Optional entrance and exit motion. */
  declare animation: 'none' | 'fade' | 'scale';
  /** Animation time in milliseconds. */
  declare duration: number;
  /** CSS timing function for animation. */
  declare easing: string;
  /** Observe anchor geometry while open. */
  declare autoUpdate: boolean;
  /** Tap mode keeps the native click. 'none' disables implicit touch tooltips. */
  declare touch: 'tap' | 'none';
  /** Optional heading above the content. */
  declare title: string;
  /** Shortcut such as `mod+s`; platform aliases adapt to Meta or Ctrl. */
  declare shortcut: string;
  /** Status type; the visible label keeps meaning in forced-colour modes. */
  declare type: 'default' | 'info' | 'success' | 'warning' | 'error';
  /** Optional text icon. If omitted, status types use a text symbol. */
  declare icon: string;
  /** Enables a nonmodal dialog tooltip with reachable links and actions. */
  declare interactive: boolean;
  /** Optional media preview URL. */
  declare image: string;
  /** Required text alternative for the media preview. */
  declare imageAlt: string;
  /** Shows a polite loading status while async content is being fetched. */
  declare loading: boolean;
  /** Number of lines shown before the optional show-more control. */
  declare maxLines: number;
  /** Maximum content height; overflow is scrollable. */
  declare maxHeight: string;
  /** Enables the accessible show-more control for clamped content. */
  declare showMore: boolean;
  /** Numeric value used by `format`. */
  declare value: number;
  /** Intl value format. */
  declare format: 'number' | 'currency' | 'percent' | 'date';
  /** BCP 47 locale of texts, values and direction; defaults to the page language. */
  declare locale: string;
  /** Digits of a numbering system such as `arab` or `deva`; data stays plain. */
  declare numberingSystem: string;
  /** Measurement system (`metric` or `imperial`) a known `unit` is converted to. */
  declare unitSystem: string;
  /** Calendar of dates, such as `islamic` or `buddhist`. */
  declare calendar: string;
  /** IANA time zone of dates. */
  declare timeZone: string;
  /** Shows dates as relative days such as "tomorrow". */
  declare relativeDate: boolean;
  /** Direction of the tooltip text; `auto` detects it per label. */
  declare bidi: 'auto' | 'ltr' | 'rtl';
  /** Isolates the text from the surrounding direction. */
  declare isolate: boolean;
  /** Shortens shown text beyond this many characters; the spoken text stays whole. */
  declare maxChars: number;
  /** Shortens to locale-cased initials instead of cutting in the middle. */
  declare abbreviate: boolean;
  /** Layout test mode that lengthens, mirrors and flags text; never spoken. */
  declare pseudoLocale: 'off' | 'expand' | 'mirror' | 'full';
  /** Writing mode of the tooltip text. */
  // prettier-ignore
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr' | 'sideways-rl' | 'sideways-lr';
  /** Line height of the text; zero picks one that fits the script. */
  declare lineHeight: number;
  /** Options of the number format, such as compact notation. */
  declare numberFormat: Record<string, string | number | boolean> | undefined;
  /** Options of the date format. */
  declare dateFormat: Record<string, string | number | boolean> | undefined;
  /** Options of `sortLabels()`. */
  declare collator: Record<string, string | number | boolean> | undefined;
  /** Options of `pluralCategory()`, such as `{ type: 'ordinal' }`. */
  declare pluralRules: Intl.PluralRulesOptions | undefined;
  /** Plural or select template (argument `count`, filled from `value`) used as content. */
  declare messageFormat:
    | string
    | {
        type: 'plural' | 'select';
        argument: string;
        variants: Record<string, unknown>;
      }
    | undefined;
  /** Message catalogs by language that replace built-in texts. */
  declare messages: Record<string, Record<string, unknown>> | undefined;
  /** ISO 4217 currency code when format is `currency`. */
  declare currency: string;
  /** Text unit appended to formatted values. */
  declare unit: string;
  /** JSON array of exact-match contextual rules; never evaluated as code. */
  declare rules: string;
  /** Context values read by exact-match rules. */
  declare context: Readonly<Record<string, string | number | boolean>>;
  /** Caches the most recently loaded async value for this instance. */
  declare cache: boolean;
  /** Text scale and padding preset. */
  declare size: 'small' | 'medium' | 'large';
  /** Spacing adjustment on top of the size preset. */
  declare density: 'normal' | 'compact' | 'comfortable' | 'spacious';
  /** Colour scheme; `auto` follows the nearest region and then the system. */
  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';
  /** Drops the default skin and keeps behaviour. */
  declare unstyled: boolean;
  /** Named palette used for the accent of the bubble and trigger. */
  declare palette: 'blues' | 'orange-blue' | 'okabe-ito' | 'brand' | undefined;
  /** Custom palette colours (hex); wins over `palette`. */
  declare colorScale: readonly string[] | null;
  /** Brand colour (`#hex` or JSON) or object; builds a complete theme. */
  declare brand:
    | string
    | {
        color: string;
        radius?: string;
        font?: string;
        scheme?: 'light' | 'dark';
      }
    | undefined;
  /** Font scale between 0.5 and 3. */
  declare fontScale: number | undefined;
  /** Token overrides, `{ '--war-tooltip-radius': '8px' }`; unsafe values are ignored. */
  declare tokens: Record<string, string> | null;
  /** Theme-following, fixed contrast, brand or compact label appearance. */
  declare variant: 'auto' | 'dark' | 'light' | 'brand' | 'label';
  /** Logical alignment of the wrapped tooltip text. */
  declare textAlign: 'start' | 'center' | 'end';
  /** Backdrop opacity. Lower values are clamped to preserve readability. */
  declare opacity: number | null;
  /** Backdrop blur radius in CSS pixels. */
  declare blurRadius: number | null;
  /** CSS stacking index for non-top-layer containers. */
  declare zIndex: number | null;
  /** Selects whether to display the authored print slot in print media. */
  declare print: 'hide' | 'static';
  /** Shows a reserved placeholder while loading. */
  declare skeleton: boolean;
  /** Minimum time a shown skeleton remains visible in milliseconds. */
  declare skeletonMinDuration: number;

  /** Records render timings so `diagnostics()` can compare them with `renderBudget`. */
  declare perf: boolean;
  /** Frame budget for one render, in milliseconds. */
  declare renderBudget: number;
  /** Largest number of chart points kept for lookups; the rest are summarised. */
  declare maxPoints: number;
  /** How points beyond `maxPoints` are reduced. */
  declare sampling: 'head' | 'stride' | 'extremes';
  /** Looks up the nearest point in a sorted window instead of scanning every point. */
  declare windowing: boolean;
  /** Flashes changed content; reduced motion always wins. */
  declare animateChanges: boolean;
  /** Creates the heavy optional parts only once the tooltip is visible or shown. */
  declare lazyParts: boolean;
  /** Shares one resize and one intersection observer between tooltips. */
  declare sharedObservers: boolean;
  /** Loads rare features on first use; `false` preloads them when attached. */
  declare lazy: boolean;
  /** `silent` keeps the last good view and the error event but shows no message. */
  declare errorState: 'show' | 'silent';
  /** Custom text renderer; failures are contained and the last good text is kept. */
  declare renderer:
    | ((context: { content: string; value: number; open: boolean }) => string)
    | null;
  /** Text shown, with what to do next, when there is nothing to display. */
  declare emptyMessage: string;
  /** Text shown, with what to do next, when the value cannot be displayed. */
  declare invalid: string;
  /** Smallest valid `value`; lower numbers are invalid. */
  declare valueMin: number | null;
  /** Largest valid `value`; higher numbers are invalid. */
  declare valueMax: number | null;
  /** Observes the parent container, the viewport or nothing. */
  declare resizeMode: 'off' | 'container' | 'viewport';
  /** Container width in pixels below which the bubble drops secondary detail. */
  declare minSize: number;
  /** Writes stable `data-testid` values on parts and records the event log. */
  declare testHooks: boolean;
  /** Fake time source for timers, frames and timestamps. */
  declare clock: {
    now(): number;
    setTimeout(callback: () => void, delay: number): unknown;
    clearTimeout(handle: unknown): void;
    frame?(callback: () => void): unknown;
    cancelFrame?(handle: unknown): void;
  } | null;
  /** Locale for numbers, dates and messages, independent of the page. */
  declare fixedLocale: string;
  /** Shows the local diagnostics panel; never active in production. */
  declare diagnosticsPanel: boolean;

  #rel = new TooltipReliability(
    this,
    (key, values) => this.localize.message(key, values),
    () => this.#text,
  );

  #skeleton = new TooltipLoading(
    () => {
      this.#syncText();
      this.#syncContentPresentation();
      this.#position.refresh();
    },
    () => this.#rel.clock,
  );

  /** Explicit provider element or selector. Otherwise uses the nearest ancestor. */
  declare provider: string | HTMLElement | null;
  /** Root element or selector for one bubble shared by its descendant triggers. */
  declare delegate: string | HTMLElement | null;
  /** CSS selector matched within the delegated root. */
  declare selector: string;
  /** Integration pattern for chart, table, field, ellipsis or feedback usage. */
  declare pattern: 'chart' | 'table' | 'field' | 'ellipsis' | 'feedback' | '';
  /** Chart points positioned as fractions of the target's bounds. */
  declare chartPoints: readonly { x: number; y: number; label: string }[];
  /** Renders point data as plain text. */
  declare chartTemplate:
    ((point: { x: number; y: number; label: string }) => string) | null;
  /** Maximum lines of text before truncation in the ellipsis pattern. */
  declare lines: number;
  /** Time in milliseconds before feedback closes. */
  declare feedbackDuration: number;
  /** Emits a local usage event after each successful showing. */
  declare interaction: boolean;
  /** Enhances a target's native title and restores it when detached. */
  declare progressive: boolean;
  /** Shows resolved positioning state adjacent to the tooltip trigger. */
  declare debug: boolean;
  /** Name given to a trigger that has no accessible name of its own. */
  declare accessibleLabel: string;
  /** Announces opening and content changes through one polite live region. */
  declare announce: boolean;
  /** Announcement verbosity: the tip text only, or the full description. */
  declare announceLevel: 'brief' | 'detailed';
  /** Text form of the description: not rendered, shown, or assistive-only. */
  declare textAlternative: 'hidden' | 'visible' | 'assistive';
  /** Motion preference: follow the system, always reduce, or always animate. */
  declare motion: 'auto' | 'reduce' | 'full';
  /** Minimum size of tip controls: finger-sized or compact. */
  declare touchTargets: 'comfortable' | 'compact';

  #provider?: WarTooltipProvider;
  #stopProvider?: () => void;
  #ownOpenDelay?: number;
  #ownCloseDelay?: number;
  #ownPlacement?: string;
  #ownMaxWidth?: string | number | null;
  #delegation?: AbortController;
  #delegateRoot?: HTMLElement;
  #delegateSource?: HTMLElement;
  #delegateSelector = '';
  #chartPoint?: WarTooltipChartPoint;
  #nativeTitle?: { target: HTMLElement; value: string };
  #feedback = '';
  #feedbackTimer?: unknown;
  #positionDetail: WarTooltipPositionDetail | null = null;
  #text = '';
  #stats: WarTooltipStats = { opens: 0, byCause: {} };

  #theme = new TooltipThemeController(this);
  #open = false;
  #visible = false;
  #emitting = false;
  #stateRevision = 0;
  #source?: HTMLElement;
  #listener?: HTMLElement;
  #binding?: AbortController;
  #sourceObserver?: MutationObserver;
  #layoutObserver?: ResizeObserver;
  #contentObserver?: MutationObserver;
  #targetObserver?: MutationObserver;
  #description?: HTMLElement;
  #described?: HTMLElement;
  #ariaExpanded: string | null = null;
  #describedId = `war-tooltip-description-${++descriptionId}`;
  #position = new TooltipPosition(this);
  #releaseGroup?: () => void;
  #timer?: unknown;
  #pressTimer?: ReturnType<typeof setTimeout>;
  #press?: TouchPress;
  #suppressClickUntil = -Infinity;
  #recentTouch = -Infinity;
  #overTrigger = false;
  #overTip = false;
  #focused = false;
  #pinned = false;
  #usingPopover = false;
  #asyncContent = '';
  #asyncError = '';
  #actionFeedback = '';
  #asyncLoader?: (signal: AbortSignal) => Promise<string>;
  #loadController?: AbortController;
  #loadRevision = 0;
  #expanded = false;
  #labelled?: HTMLElement;
  #warnedName = false;
  #announcements: string[] = [];
  #pending = new Map<'open' | 'content', string>();
  #returning = false;
  #announceTimer?: ReturnType<typeof setTimeout>;
  #summary = '';
  #snapshot?: TooltipSnapshot;
  #cachedContent: string | undefined;
  private readonly catalog = new Messages();
  private readonly localize = new CollapseText(this, this.catalog, () => ({
    numberingSystem: this.numberingSystem,
    pseudo: this.pseudoLocale,
  }));
  #langOwned = false;
  #seenLocale: { locale: string; direction: 'ltr' | 'rtl' } | undefined;

  constructor() {
    super();
    this.trigger = defaultTriggers;
    this.content = '';
    this.longPressDelay = 500;
    this.focusVisibleOnly = false;
    this.controlled = false;
    this.dismissOn = defaultDismissal;
    this.wrapDisabled = false;
    this.onlyWhenTruncated = false;
    this.group = '';
    this.warmup = 700;
    this.target = null;
    this.anchor = null;
    this.logical = true;
    this.flip = true;
    this.shift = true;
    this.padding = 8;
    this.fallbackPlacements = '';
    this.gap = null;
    this.offset = null;
    this.arrow = false;
    this.arrowSize = 8;
    this.arrowShape = 'triangle';
    this.arrowOffset = 4;
    this.followCursor = false;
    this.cursorSmoothing = 0;
    this.boundary = 'viewport';
    this.container = 'viewport';
    this.virtualAnchor = null;
    this.matchWidth = 'none';
    this.avoid = '';
    this.stacking = 'allow';
    this.animation = 'none';
    this.duration = 140;
    this.easing = 'ease-out';
    this.autoUpdate = true;
    this.touch = 'tap';
    this.title = '';
    this.shortcut = '';
    this.type = 'default';
    this.icon = '';
    this.interactive = false;
    this.image = '';
    this.imageAlt = '';
    this.loading = false;
    this.maxLines = 0;
    this.maxHeight = '';
    this.showMore = false;
    this.value = Number.NaN;
    this.format = 'number';
    this.locale = '';
    this.numberingSystem = '';
    this.unitSystem = '';
    this.calendar = '';
    this.timeZone = '';
    this.relativeDate = false;
    this.bidi = 'auto';
    this.isolate = true;
    this.maxChars = 0;
    this.abbreviate = false;
    this.pseudoLocale = 'off';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 0;
    this.currency = 'USD';
    this.unit = '';
    this.rules = '';
    this.context = {};
    this.cache = true;
    this.provider = null;
    this.delegate = null;
    this.selector = '';
    this.pattern = '';
    this.chartPoints = [];
    this.chartTemplate = null;
    this.lines = 1;
    this.feedbackDuration = 1500;
    this.interaction = false;
    this.progressive = false;
    this.debug = false;
    this.size = 'medium';
    this.density = 'normal';
    this.theme = 'auto';
    this.unstyled = false;
    this.palette = undefined;
    this.colorScale = null;
    this.brand = undefined;
    this.fontScale = undefined;
    this.tokens = null;
    this.variant = 'auto';
    this.textAlign = 'start';
    this.opacity = null;
    this.blurRadius = null;
    this.zIndex = null;
    this.print = 'hide';
    this.skeleton = false;
    this.skeletonMinDuration = 180;
    this.accessibleLabel = '';
    this.announce = false;
    this.announceLevel = 'brief';
    this.textAlternative = 'hidden';
    this.motion = 'auto';
    this.touchTargets = 'comfortable';
    this.perf = false;
    this.renderBudget = 16;
    this.maxPoints = 10000;
    this.sampling = 'stride';
    this.windowing = false;
    this.animateChanges = true;
    this.lazyParts = false;
    this.sharedObservers = true;
    this.lazy = true;
    this.errorState = 'show';
    this.renderer = null;
    this.emptyMessage = '';
    this.invalid = '';
    this.valueMin = null;
    this.valueMax = null;
    this.resizeMode = 'off';
    this.minSize = 0;
    this.testHooks = true;
    this.clock = null;
    this.fixedLocale = '';
    this.diagnosticsPanel = false;
  }

  /** Pointer opening delay in milliseconds, with a provider default. */
  get openDelay(): number {
    return (
      this.#ownOpenDelay ??
      this.#provider?.defaults?.openDelay ??
      (this.variant === 'label' ? 0 : 400)
    );
  }
  set openDelay(value: number | undefined) {
    const previous = this.openDelay;
    this.#ownOpenDelay = value;
    this.requestUpdate('openDelay', previous);
  }

  /** Pointer closing delay in milliseconds, with a provider default. */
  get closeDelay(): number {
    return this.#ownCloseDelay ?? this.#provider?.defaults?.closeDelay ?? 120;
  }
  set closeDelay(value: number | undefined) {
    const previous = this.closeDelay;
    this.#ownCloseDelay = value;
    this.requestUpdate('closeDelay', previous);
  }

  /** Preferred placement, with a provider default. */
  get placement(): string {
    return this.#ownPlacement ?? this.#provider?.defaults?.placement ?? 'top';
  }
  set placement(value: string | undefined) {
    const previous = this.placement;
    this.#ownPlacement = value;
    this.requestUpdate('placement', previous);
  }

  /** Optional maximum width for this bubble. */
  get maxWidth(): string | number | null {
    return this.#ownMaxWidth ?? this.#provider?.defaults?.maxWidth ?? null;
  }
  set maxWidth(value: string | number | null) {
    const previous = this.maxWidth;
    this.#ownMaxWidth = value;
    this.requestUpdate('maxWidth', previous);
  }

  /** Resolved defaults for the positioning surface. */
  get providerDefaults(): WarTooltipDefaults {
    return this.#provider?.defaults ?? {};
  }

  /** Requested visibility. Assign while detached to show on connection. */
  get open(): boolean {
    return this.#open;
  }
  set open(value: boolean) {
    if (this.#emitting) return;
    const next = value === true;
    if (next === this.#open) return;
    const previous = this.#open;
    this.#open = next;
    this.requestUpdate('open', previous);
    if (this.isConnected && this.hasUpdated) this.#apply(next, 'property');
  }

  /** Requests display, or emits a request if controlled. */
  show(): boolean {
    return this.#request(true, 'api');
  }

  /** Requests hiding, or emits a request if controlled. */
  hide(): boolean {
    return this.#request(false, 'api');
  }

  /** The scheme the tooltip renders in. */
  get resolvedTheme(): 'light' | 'dark' | 'high-contrast' {
    return this.#theme.scheme;
  }

  /** The density in effect, after region and `WarUIConfig` inheritance. */
  get resolvedDensity(): 'compact' | 'comfortable' | 'spacious' {
    return this.#theme.density;
  }

  /** Current styling states, such as `open`, `hovered` or `empty`; also in `data-state`. */
  get stateList(): readonly string[] {
    return this.#theme.states;
  }

  /** Outcome of `brand`: contrast checks, or the error. */
  async getBrandReport(): Promise<
    { ok: boolean; contrast: ContrastCheck[]; error?: string } | undefined
  > {
    await loadFeature<typeof Theming>(this, 'theming');
    return this.#theme.brandReport;
  }

  /** Accents picked from `palette` or `colorScale` and their contrast. */
  async getPaletteReport(): Promise<TooltipPaletteReport | undefined> {
    await loadFeature<typeof Theming>(this, 'theming');
    return this.#theme.paletteReport;
  }

  /** Every token in effect as plain CSS for design tools, with contrast data. */
  async exportTokens(scope = ':root'): Promise<string> {
    const theming = await loadFeature<typeof Theming>(this, 'theming');
    return theming?.exportTokens(
      this.#theme.scheme,
      this.#theme.appliedTokens,
      scope,
    ) ?? '';
  }

  /** Repositions an open tooltip, including when observation is disabled. */
  refreshPosition(): void {
    this.#position.refresh();
  }

  /** Queries a fresh snapshot without moving focus. */
  getState(): WarTooltipState {
    return {
      open: this.#visible,
      requestedOpen: this.#open,
      content: this.#text,
      target: this.#source ?? null,
      position: this.#positionDetail
        ? {
            ...this.#positionDetail,
            middleware: [...this.#positionDetail.middleware],
          }
        : null,
      dataState: this.#rel.dataState,
      paused: this.#rel.paused,
      compact: this.#rel.compact,
      materialised: this.#rel.materialised,
      summary: this.#rel.summary,
      error: this.error,
    };
  }

  /** Last contained failure (renderer, template, formatter, loader or handler), if any. */
  get error(): WarTooltipState['error'] {
    return this.#asyncError
      ? {
          source: 'loader',
          message: this.#asyncError,
          count: 1,
          tripped: false,
        }
      : this.#rel.failure;
  }

  /** Where the data stands: ready, loading, empty, invalid or partial. */
  get dataState(): WarTooltipState['dataState'] {
    return this.#rel.dataState;
  }

  /** The most recent events this tooltip emitted; empty when test hooks are off. */
  get eventLog(): WarTooltipLogEntry[] {
    return this.#rel.eventLog;
  }

  /** Local counters and timings; nothing leaves the page. */
  diagnostics(): WarTooltipDiagnostics {
    return this.#rel.diagnostics();
  }

  /**
   * Applies changes to `content`, `value`, `title`, `type`, `unit`, `loading`,
   * `context` or `chartPoints` on the next frame. Unchanged values are skipped
   * and a burst collapses into one render. Returns how many values differ.
   */
  updateData(
    patch: Partial<
      Pick<
        WarTooltip,
        | 'content'
        | 'value'
        | 'title'
        | 'type'
        | 'unit'
        | 'loading'
        | 'context'
        | 'chartPoints'
      >
    >,
  ): number {
    const allowed = [
      'content',
      'value',
      'title',
      'type',
      'unit',
      'loading',
      'context',
      'chartPoints',
    ];
    return this.#rel.queue(
      Object.fromEntries(
        Object.entries(patch).filter(([key]) => allowed.includes(key)),
      ),
    );
  }

  /** Stops queued updates, animation and resize work until `resume()`. */
  pause(): void {
    this.#rel.pause();
  }

  /** Applies everything queued while paused as one render. */
  resume(): void {
    this.#rel.resume();
  }

  /** Releases every listener, timer and observer, then detaches. Append it to reuse it. */
  destroy(): void {
    this.#rel.restoreFocus();
    if (this.isConnected) this.remove();
    else this.disconnectedCallback();
    this.#rel.dispose();
    this.#asyncLoader = undefined;
    this.#asyncContent = '';
    this.#asyncError = '';
    this.#cachedContent = undefined;
    this.#chartPoint = undefined;
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.#rel.record(name);
    if (name === 'before-show' || name === 'show') this.#rel.materialise();
    try {
      return super.emit(name, detail, options);
    } catch (error) {
      this.#rel.fail('handler', error);
      return true;
    }
  }

  /** Repositions and returns the last completed measurement, if one exists. */
  position(): WarTooltipPositionDetail | null {
    this.refreshPosition();
    return this.getState().position;
  }

  /** Usage recorded in this tooltip instance. */
  getStats(): WarTooltipStats {
    return { opens: this.#stats.opens, byCause: { ...this.#stats.byCause } };
  }

  /** Clears the local usage counts. */
  resetStats(): void {
    this.#stats = { opens: 0, byCause: {} };
  }

  /** Shows and announces action feedback near the trigger. */
  showFeedback(
    message = this.localize.message('tooltipFeedbackCopied'),
  ): boolean {
    if (this.pattern !== 'feedback' || !this.isConnected) return false;
    if (!this.hasUpdated) {
      void this.updateComplete.then(() => {
        if (this.isConnected) this.showFeedback(message);
      });
      return true;
    }
    if (typeof message !== 'string' || !message.trim()) return false;
    this.#feedback = message;
    this.#syncText();
    if (!this.#visible && !this.#request(true, 'api')) {
      this.#feedback = '';
      this.#syncText();
      return false;
    }
    this.#rel.clock.clearTimeout(this.#feedbackTimer);
    this.#feedbackTimer = this.#rel.clock.setTimeout(
      () => {
        this.#request(false, 'api');
      },
      milliseconds(this.feedbackDuration, 1500),
    );
    this.requestUpdate();
    return true;
  }

  /** Load dynamic content with cancellation, in-instance caching, and recoverable errors. */
  async loadContent(
    loader?: (signal: AbortSignal) => Promise<string>,
  ): Promise<string> {
    if (loader && loader !== this.#asyncLoader) {
      this.#asyncLoader = loader;
      this.#cachedContent = undefined;
    }
    if (!this.#asyncLoader) return this.#asyncContent;
    if (this.cache && this.#cachedContent !== undefined) {
      this.#asyncContent = this.#cachedContent;
      this.#asyncError = '';
      this.loading = false;
      this.#syncText();
      return this.#asyncContent;
    }
    this.#loadController?.abort();
    const controller = (this.#loadController = new AbortController());
    const revision = ++this.#loadRevision;
    this.#asyncError = '';
    this.loading = true;
    this.requestUpdate();
    this.#syncText();
    try {
      const value = await this.#asyncLoader(controller.signal);
      if (revision !== this.#loadRevision || controller.signal.aborted)
        return this.#asyncContent;
      this.#asyncContent = String(value ?? '');
      if (this.cache) {
        this.#cachedContent = this.#asyncContent;
      }
      this.#asyncError = '';
      return this.#asyncContent;
    } catch (error) {
      if (revision !== this.#loadRevision || controller.signal.aborted)
        return this.#asyncContent;
      this.#asyncError =
        error instanceof Error && error.message
          ? error.message
          : this.localize.message('tooltipLoadFailed');
      this.emit('content-error', { message: this.#asyncError });
      return '';
    } finally {
      if (revision === this.#loadRevision) {
        this.loading = false;
        this.#loadController = undefined;
        this.requestUpdate();
        this.#syncText();
      }
    }
  }

  /** Repeats the most recent async content load after an error. */
  async retry(): Promise<boolean> {
    const hadFailures = this.#rel.hadFailures;
    this.#rel.reset();
    if (!this.#asyncLoader) {
      if (!hadFailures) return false;
      this.requestUpdate();
      await this.updateComplete;
      return !this.#rel.hadFailures;
    }
    this.#cachedContent = undefined;
    await this.loadContent();
    return this.#asyncError === '';
  }

  /** Computed role, name and description of the trigger and the tip. */
  describe(): WarTooltipDescription {
    return {
      role: this.interactive ? 'dialog' : 'tooltip',
      name: accessibleName(this.#listener ?? this.#source),
      description: this.#description?.textContent ?? '',
      text: this.#text,
    };
  }

  /** Every key the tooltip reacts to, with a localized description. */
  get keymap(): readonly WarTooltipKey[] {
    const keys: WarTooltipKey[] = [];
    const entry = (key: string, action: string, text: string) =>
      keys.push({ key, action, description: this.localize.message(text) });
    if (this.#triggers('focus') || this.#triggers('longpress'))
      entry('Tab', 'focus', 'tooltipKeyFocus');
    if (this.#triggers('click')) {
      entry('Enter', 'toggle', 'tooltipKeyToggle');
      entry('Space', 'toggle', 'tooltipKeyToggle');
    }
    if (this.#dismisses('escape'))
      entry('Escape', 'dismiss', 'tooltipKeyEscape');
    return keys;
  }

  /** The keyboard path of every pointer-only way to open the tooltip. */
  get keyboardAlternatives(): readonly WarTooltipKeyboardAlternative[] {
    const list: WarTooltipKeyboardAlternative[] = [];
    const entry = (pointer: string, key: string, text: string) =>
      list.push({ pointer, key, description: this.localize.message(text) });
    if (this.#triggers('hover')) entry('hover', 'Tab', 'tooltipAltHover');
    if (this.#triggers('longpress'))
      entry('longpress', 'Tab', 'tooltipAltLongPress');
    if (
      this.#triggers('click') ||
      (this.touch === 'tap' && !this.#triggers('manual'))
    )
      entry('tap', 'Enter', 'tooltipAltTap');
    return list;
  }

  /** Name, value, position and state of this tip among its group. */
  item(): WarTooltipItem {
    const members = groupMembers(this, this.group);
    const index = members.indexOf(this);
    return {
      name: accessibleName(this.#listener ?? this.#source),
      value: this.#formatValue() || this.#text,
      position: index + 1 || 1,
      size: members.length || 1,
      open: this.#visible,
    };
  }

  /** Moves focus to the trigger without opening anything by itself. */
  focusTarget(options?: FocusOptions): void {
    const target =
      this.#source ??
      this.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]',
      );
    target?.focus(options);
  }

  /** Last change summary produced by `describeChanges()`. */
  get changeSummary(): string {
    return this.#summary;
  }

  /** Summarises what changed since the previous call and speaks it politely. */
  describeChanges(): string {
    const now = this.#currentSnapshot();
    const before = this.#snapshot ?? now;
    const parts: string[] = [];
    if (now.text !== before.text)
      parts.push(
        this.localize.message('tooltipChangedContent', {
          previous: brief(before.text),
          current: brief(now.text),
        }),
      );
    if (now.title !== before.title)
      parts.push(
        this.localize.message('tooltipChangedTitle', {
          current: brief(now.title),
        }),
      );
    if (now.type !== before.type)
      parts.push(
        this.localize.message('tooltipChangedType', { current: now.type }),
      );
    this.#snapshot = now;
    this.#summary = parts.length
      ? parts.join(' ')
      : this.localize.message('tooltipNoChanges');
    clearTimeout(this.#announceTimer);
    this.#announcements = [];
    this.#speak(this.#summary);
    this.requestUpdate();
    return this.#summary;
  }

  #currentSnapshot(): TooltipSnapshot {
    return {
      text: this.#text,
      title: this.title,
      type: this.#effectiveType(),
    };
  }

  #speak(message: string): void {
    const region = this.renderRoot.querySelector('[part=announcer]');
    if (region) region.textContent = message;
  }

  #queue(kind: 'open' | 'content', message: string): void {
    if (!this.announce) return;
    const pending = this.#pending;
    if (message) {
      pending.set(kind, message);
      if (kind === 'content' && pending.has('open'))
        pending.set('open', message);
    } else pending.delete(kind);
    clearTimeout(this.#announceTimer);
    this.#announceTimer = setTimeout(() => {
      this.#speak([...new Set(pending.values())].join(' '));
      pending.clear();
    }, 150);
  }

  #announcement(): string {
    return this.announceLevel === 'detailed'
      ? (this.#description?.textContent ?? this.#text)
      : this.#text;
  }

  #focusInTip(): boolean {
    const panel = this.#panel();
    const active = this.ownerDocument.activeElement;
    if (!panel) return false;
    if (panel.contains(this.shadowRoot?.activeElement ?? null)) return true;
    if (!active || active === this.#source || this.#source?.contains(active))
      return false;
    return Array.from(panel.querySelectorAll('slot')).some((slot) =>
      slot
        .assignedElements({ flatten: true })
        .some((element) => element === active || element.contains(active)),
    );
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.#onActionClick);
    this.#connectProvider();
    this.#rel.connected();
    this.#contentObserver = new MutationObserver(this.#onSlotChange);
    this.#contentObserver.observe(this, {
      subtree: true,
      childList: true,
      characterData: true,
    });
    if (this.hasUpdated) this.requestUpdate();
  }

  override disconnectedCallback(): void {
    this.#rel.release();
    this.removeEventListener('click', this.#onActionClick);
    this.#stopProvider?.();
    this.#stopProvider = undefined;
    this.#provider = undefined;
    this.#resetDelegation();
    this.#rel.clock.clearTimeout(this.#feedbackTimer);
    this.#feedback = '';
    this.#positionDetail = null;
    this.#skeleton.clear();
    this.#loadRevision++;
    this.#loadController?.abort();
    this.#loadController = undefined;
    clearTimeout(this.#announceTimer);
    this.#pending.clear();
    this.#clearDelay();
    this.#endPress(false);
    this.#detachBinding();
    this.#targetObserver?.disconnect();
    this.#targetObserver = undefined;
    this.#contentObserver?.disconnect();
    this.#contentObserver = undefined;
    this.#position.stop();
    this.#releaseGroup?.();
    this.#releaseGroup = undefined;
    this.#visible = false;
    super.disconnectedCallback();
  }

  override render() {
    const heavy = this.lazyParts && !this.#rel.materialised;
    const lines = Math.max(1, Math.min(20, Math.floor(this.lines || 1)));
    return html`<span
        part="trigger"
        data-ellipsis=${this.pattern === 'ellipsis' ? (lines > 1 ? 'multiple' : '') : nothing}
        ><slot @slotchange=${this.#onSlotChange}></slot
      ></span>
      <span
        part="text-alternative"
        data-mode=${this.textAlternative}
        ?hidden=${
          this.textAlternative !== 'visible' &&
          this.textAlternative !== 'assistive'
        }
      ></span>
      ${
        this.pattern === 'field'
          ? html`<button
              part="field-help"
              type="button"
              aria-label=${this.localize.message('tooltipFieldHelp')}
              aria-expanded=${String(this.#visible)}
              @focus=${() => this.#request(true, 'focus')}
              @click=${() => this.#request(true, 'click')}
              @blur=${this.#fieldBlur}
            >
              ?
            </button>`
          : nothing
      }
      ${
        this.pattern === 'feedback'
          ? html`<span data-tooltip-feedback role="status" aria-live="polite"
              >${this.#feedback}</span
            >`
          : nothing
      }
      ${
        this.debug
          ? html`<span part="debug"
              >${
                this.#positionDetail
                  ? `${this.#positionDetail.placement} · ${this.#positionDetail.middleware.join(', ')}`
                  : this.localize.message('tooltipDebugInactive')
              }</span
            >`
          : nothing
      }
      <span data-locale-status role="status" aria-live="polite"></span>
      <div
        part="tooltip bubble"
        role="tooltip"
        hidden
        tabindex="-1"
        data-type="${this.type || 'default'}"
        data-interactive="${this.interactive ? 'true' : 'false'}"
        @pointerenter=${this.#enterTip}
        @pointerleave=${this.#leaveTip}
        @pointercancel=${this.#leaveTip}
        @click=${this.#onActionClick}
        @keydown=${this.#onPanelKeydown}
      >
        <span part="header" data-custom-header hidden
          ><slot name="header" @slotchange=${this.#onSlotChange}></slot></span
        ><span data-header part="header" hidden
          ><span part="icon" data-icon-wrap aria-hidden="true"
            ><slot name="icon" @slotchange=${this.#onSlotChange}
              ><span data-icon></span></slot></span
          ><strong part="title" data-title></strong
          ><kbd data-shortcut part="shortcut"></kbd></span
        >${heavy ? nothing : html`<img data-image part="image" hidden />`}<span
          data-content
          part="content"
          data-clamped="false"
          ><slot name="content" @slotchange=${this.#onSlotChange}></slot
          ><span data-text></span><span data-async></span></span
        ><span part="empty" data-empty hidden
          ><slot name="empty" @slotchange=${this.#onSlotChange}></slot></span
        >${
          heavy
            ? nothing
            : html`<span part="skeleton" aria-hidden="true" hidden
                ><span></span><span></span
              ></span>`
        }<span
          data-state
          part="status"
          role="status"
          aria-live="polite"
          hidden
        ></span
        ><span data-error part="error" role="alert" hidden></span>${
          heavy
            ? nothing
            : html`<button
                type="button"
                data-more
                part="more"
                hidden
                aria-expanded="false"
                @click=${this.#toggleExpanded}
              ></button>`
        }<span data-actions part="actions"
          ><slot name="actions" @slotchange=${this.#onSlotChange}></slot></span
        ><span part="arrow" aria-hidden="true" hidden></span>
      </div>
      ${
        heavy
          ? nothing
          : html`<div part="print-hints" data-print=${this.print}>
              <slot name="print"></slot>
            </div>`
      }
      <span data-tooltip-measure aria-hidden="true"></span>
      <span
        part="announcer"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      ></span>`;
  }

  protected override willUpdate(changes: PropertyValues<this>): void {
    super.willUpdate(changes);
    this.#rel.beginRender();
    if (changes.has('pseudoLocale'))
      this.pseudoLocale = TOOLTIP_PSEUDO.includes(this.pseudoLocale)
        ? this.pseudoLocale
        : 'off';
    if (changes.has('messages'))
      for (const [language, catalog] of Object.entries(this.messages ?? {}))
        this.catalog.register(language, catalog);
    if (changes.has('locale')) {
      const locale = validLocale(this.locale);
      if (locale) {
        this.setAttribute('lang', locale);
        this.#langOwned = true;
      } else if (this.#langOwned) {
        this.removeAttribute('lang');
        this.#langOwned = false;
      }
      this.localize.refresh();
    }
  }

  #announceLocale(): void {
    const next = {
      locale: this.localize.locale,
      direction: this.currentDirection(),
    };
    const previous = this.#seenLocale;
    this.#seenLocale = next;
    if (
      !previous ||
      (previous.locale === next.locale && previous.direction === next.direction)
    )
      return;
    const status = this.renderRoot.querySelector('[data-locale-status]');
    if (status)
      status.textContent = this.localize.message('tooltipLocaleChanged', {
        language: languageName(next.locale),
      });
    this.emit('locale-change', { ...next, previous: previous.locale });
    if (this.#visible) this.#startPositioning();
  }

  protected override updated(changes: PropertyValues<this>): void {
    if (changes.has('provider')) this.#connectProvider();
    if (changes.has('pattern')) {
      if (changes.get('pattern') === 'feedback') this.#detachBinding();
      this.#binding?.abort();
      this.#binding = undefined;
      if (this.pattern !== 'chart') this.#chartPoint = undefined;
    }
    this.#syncDelegation();
    this.#skeleton.sync(this.skeleton, this.loading, this.skeletonMinDuration);
    this.#bind();
    if (changes.has('progressive')) this.#syncNativeTitle();
    if (
      changes.has('target') ||
      changes.has('anchor') ||
      changes.has('delegate') ||
      !this.#targetObserver
    )
      this.#observeTarget();
    this.#syncText();
    this.#syncContentPresentation();
    this.#theme.syncPanel();
    this.#theme.syncStates();
    this.#announceLocale();
    if (this.#open && !this.#visible) this.#apply(true, 'property');
    else if (
      this.#visible &&
      positioningProperties.some((key) => changes.has(key))
    )
      this.#startPositioning();
    if (this.#visible && this.#requireTruncation() && !this.#truncated())
      this.#request(false, 'truncation');
    this.#rel.noteContent(this.#text);
    this.#rel.synced();
    this.#rel.endRender();
  }

  #connectProvider(): void {
    const explicit = this.provider
      ? resolveTooltipElement(this, this.provider)
      : undefined;
    const provider =
      explicit instanceof WarTooltipProvider
        ? explicit
        : tooltipAncestor(
            composedParent(this),
            (element): element is WarTooltipProvider =>
              element instanceof WarTooltipProvider,
          );
    if (provider === this.#provider) return;
    this.#stopProvider?.();
    this.#provider = provider;
    this.#stopProvider = provider?.subscribe(() => {
      if (provider.isConnected) this.#providerUpdated();
      else this.#connectProvider();
    });
    this.#providerUpdated();
  }

  #providerUpdated = (): void => {
    this.requestUpdate();
    if (this.#visible) this.#startPositioning();
    else if (this.#overTrigger && this.#triggers('hover'))
      this.#delay(true, milliseconds(this.openDelay, 400), 'hover');
  };

  #fieldBlur = (event: FocusEvent): void => {
    if (event.relatedTarget === this.#source) return;
    this.#maybeClose('focus', 0);
  };

  #syncNativeTitle(): void {
    const source = this.#source;
    const title = this.#nativeTitle;
    if (title && (!this.progressive || title.target !== source)) {
      if (!title.target.hasAttribute('title'))
        title.target.setAttribute('title', title.value);
      this.#nativeTitle = undefined;
    }
    const value = this.progressive ? source?.getAttribute('title') : undefined;
    if (value && source) {
      this.#nativeTitle = { target: source, value };
      source.removeAttribute('title');
    }
  }

  #panel(): HTMLElement | undefined {
    return (
      this.renderRoot.querySelector<HTMLElement>('[part~=tooltip]') ?? undefined
    );
  }

  #wrapper(): HTMLElement | undefined {
    return (
      this.renderRoot.querySelector<HTMLElement>('[part=trigger]') ?? undefined
    );
  }

  #anchorReference(): HTMLElement | VirtualElement | undefined {
    if (this.pattern === 'chart' && this.#chartPoint && this.#source) {
      const point = this.#chartPoint;
      const source = this.#source;
      return {
        contextElement: source,
        getBoundingClientRect: () => {
          const rect = source.getBoundingClientRect();
          return DOMRect.fromRect({
            x: rect.left + rect.width * point.x,
            y: rect.top + rect.height * point.y,
          });
        },
      };
    }
    if (this.virtualAnchor)
      return virtualReference(this.virtualAnchor, this.#source);
    const anchor = this.anchor;
    if (
      anchor &&
      typeof anchor === 'object' &&
      'x' in anchor &&
      'y' in anchor &&
      !(anchor instanceof HTMLElement)
    ) {
      if (!Number.isFinite(anchor.x) || !Number.isFinite(anchor.y))
        return undefined;
      return {
        getBoundingClientRect: () =>
          DOMRect.fromRect({ x: anchor.x, y: anchor.y }),
      };
    }
    return anchor instanceof HTMLElement
      ? resolveTooltipElement(this, anchor)
      : this.#source;
  }

  #resetDelegation(): void {
    this.#delegation?.abort();
    this.#delegation = undefined;
    this.#delegateRoot = this.#delegateSource = undefined;
  }

  #syncDelegation(): void {
    const root = this.delegate
      ? resolveTooltipElement(this, this.delegate)
      : undefined;
    const selector =
      this.selector?.trim() ||
      (this.pattern === 'table'
        ? '[data-tooltip], [data-tooltip-overflow]'
        : '');
    if (root === this.#delegateRoot && selector === this.#delegateSelector)
      return;
    this.#resetDelegation();
    this.#delegateSelector = selector;
    if (!root || !selector || !this.isConnected) return;
    try {
      root.matches(selector);
    } catch {
      return;
    }
    this.#delegateRoot = root;
    const signal = (this.#delegation = new AbortController()).signal;
    const options = { signal, capture: true };
    const removal = new MutationObserver(() => {
      const source = this.#delegateSource;
      if (
        source &&
        (!source.isConnected || !isComposedAncestor(root, source))
      ) {
        this.#delegateSource = undefined;
        this.#bind();
      }
    });
    removal.observe(root, { subtree: true, childList: true });
    signal.addEventListener('abort', () => removal.disconnect(), {
      once: true,
    });
    root.addEventListener(
      'pointerover',
      (event) => {
        if (this.#selectDelegate(event)) this.#enterTrigger(event);
      },
      options,
    );
    root.addEventListener(
      'pointerout',
      (event) => {
        if (this.#leftDelegate(event)) this.#leaveTrigger(event);
      },
      options,
    );
    root.addEventListener(
      'focusin',
      (event) => {
        if (this.#selectDelegate(event)) this.#focusTrigger(event);
      },
      options,
    );
    root.addEventListener(
      'focusout',
      (event) => {
        if (this.#leftDelegate(event)) this.#blurTrigger(event);
      },
      options,
    );
    root.addEventListener(
      'pointerdown',
      (event) => {
        if (this.#selectDelegate(event)) this.#pointerDown(event);
      },
      options,
    );
    root.addEventListener(
      'click',
      (event) => {
        if (this.#selectDelegate(event)) this.#click(event);
      },
      options,
    );
    root.addEventListener(
      'contextmenu',
      (event) => {
        if (this.#selectDelegate(event)) this.#contextMenu(event);
      },
      options,
    );
  }

  #selectDelegate(event: Event): boolean {
    const path = event.composedPath();
    const root = this.#delegateRoot;
    if (!root) return false;
    const end = path.indexOf(root);
    if (end < 1) return false;
    const source = path
      .slice(0, end)
      .find(
        (target): target is HTMLElement =>
          target instanceof HTMLElement &&
          target.matches(this.#delegateSelector),
      );
    if (!source) return false;
    if (source !== this.#delegateSource || source !== this.#source) {
      this.#delegateSource = source;
      this.#bind();
    }
    return true;
  }

  #leftDelegate(event: MouseEvent | FocusEvent): boolean {
    const source = this.#delegateSource;
    return Boolean(
      source &&
      event.composedPath().includes(source) &&
      !(
        event.relatedTarget instanceof Node &&
        isComposedAncestor(source, event.relatedTarget)
      ),
    );
  }

  #delegateText(): string {
    const source = this.#source;
    if ((!this.#delegateRoot && this.pattern !== 'field') || !source) return '';
    return (
      source.getAttribute('data-tooltip')?.trim() ||
      (this.pattern === 'table' ? (source.textContent?.trim() ?? '') : '')
    );
  }

  #chartPointer = (event: PointerEvent): void => {
    const source = this.#source;
    if (
      !source ||
      (event.pointerType === 'touch' && event.type !== 'pointerdown')
    )
      return;
    const bounds = source.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return;
    this.#setPoint(
      this.#rel.nearest(
        event.clientX - bounds.left,
        event.clientY - bounds.top,
        bounds,
      ),
    );
  };

  #chartFocus = (event: FocusEvent): void => {
    const marker = event
      .composedPath()
      .find(
        (target): target is HTMLElement =>
          target instanceof HTMLElement &&
          target.hasAttribute('data-war-tooltip-index'),
      );
    if (marker)
      this.#setPoint(this.chartPoints[Number(marker.dataset.warTooltipIndex)]);
  };

  #setPoint(point: WarTooltipChartPoint | undefined): void {
    if (!point || this.#chartPoint === point) return;
    this.#chartPoint = point;
    this.#syncText();
    if (this.#visible) this.#startPositioning();
  }

  #chartText(): string {
    const point = this.pattern === 'chart' ? this.#chartPoint : undefined;
    const template = this.chartTemplate;
    if (!point) return '';
    return template
      ? this.#rel.guard('template', () => template(point), point.label)
      : point.label;
  }

  #resolveSource(): HTMLElement | undefined {
    if (this.#delegateRoot) {
      const source = this.#delegateSource;
      return source?.isConnected &&
        isComposedAncestor(this.#delegateRoot, source)
        ? source
        : undefined;
    }
    if (this.target !== null && this.target !== '')
      return resolveTooltipElement(this, this.target);
    const slot = this.#wrapper()?.querySelector<HTMLSlotElement>('slot');
    const child = slot
      ?.assignedElements({ flatten: true })
      .find(
        (element): element is HTMLElement => element instanceof HTMLElement,
      );
    return (
      child ??
      (this.anchor instanceof HTMLElement
        ? resolveTooltipElement(this, this.anchor)
        : undefined)
    );
  }

  #onSlotChange = (): void => {
    if (!this.isConnected) return;
    this.#syncDelegation();
    this.#bind();
    this.#syncNativeTitle();
    this.#syncText();
    this.#syncContentPresentation();
    this.#layoutChanged();
  };

  #observeTarget(): void {
    this.#targetObserver?.disconnect();
    this.#targetObserver = undefined;
    if (!this.target && !(this.anchor instanceof HTMLElement) && !this.delegate)
      return;
    const observer = new MutationObserver(() => {
      this.#syncDelegation();
      this.#bind();
      if (!this.#anchorReference()) this.#apply(false, 'target', true);
    });
    const root = this.getRootNode();
    observer.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['id'],
    });
    if (root !== this.ownerDocument)
      observer.observe(this.ownerDocument, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['id'],
      });
    this.#targetObserver = observer;
  }

  #bind(): void {
    const source = this.#resolveSource();
    const wrapper = this.#wrapper();
    const disabledWrapper =
      this.wrapDisabled &&
      source?.parentElement === this &&
      source.matches(disabledControl);
    const listener = disabledWrapper ? wrapper : source;
    if (source === this.#source && listener === this.#listener && this.#binding)
      return;
    const previous = this.#source;
    this.#clearDelay();
    this.#endPress(false);
    this.#detachBinding();
    this.#source = source;
    this.#syncNativeTitle();
    this.#listener = listener;
    if (disabledWrapper) {
      wrapper?.setAttribute('data-disabled', '');
      wrapper?.setAttribute('tabindex', '0');
      wrapper?.setAttribute('role', 'group');
      wrapper?.setAttribute('aria-disabled', 'true');
      const label =
        source.getAttribute('aria-label') || source.textContent?.trim();
      if (label) wrapper?.setAttribute('aria-label', label);
    }
    if (!this.isConnected) return;
    const binding = (this.#binding = new AbortController());
    const options = { signal: binding.signal };
    if (!this.#delegateRoot) {
      listener?.addEventListener('pointerenter', this.#enterTrigger, options);
      listener?.addEventListener('pointerleave', this.#leaveTrigger, options);
      listener?.addEventListener('focusin', this.#focusTrigger, options);
      listener?.addEventListener('focusout', this.#blurTrigger, options);
      listener?.addEventListener('pointerdown', this.#pointerDown, options);
      listener?.addEventListener('click', this.#click, {
        ...options,
        capture: true,
      });
      listener?.addEventListener('contextmenu', this.#contextMenu, options);
    }
    if (this.pattern === 'chart') {
      listener?.addEventListener('pointermove', this.#chartPointer, options);
      listener?.addEventListener('pointerover', this.#chartPointer, options);
      listener?.addEventListener('focusin', this.#chartFocus, {
        ...options,
        capture: true,
      });
      listener?.addEventListener('pointerdown', this.#chartPointer, {
        ...options,
        capture: true,
      });
    }
    const overlay = this.#overlay();
    overlay?.addEventListener(
      'close',
      () => this.#apply(false, 'target', true),
      options,
    );
    overlay?.addEventListener(
      'toggle',
      (event) => {
        if ('newState' in event && event.newState === 'closed')
          this.#apply(false, 'target', true);
      },
      options,
    );
    const doc = this.ownerDocument;
    const view = doc.defaultView;
    doc.addEventListener('pointerdown', this.#outside, {
      ...options,
      capture: true,
    });
    doc.addEventListener('pointermove', this.#pointerMove, {
      ...options,
      capture: true,
    });
    doc.addEventListener('pointerup', this.#pointerUp, {
      ...options,
      capture: true,
    });
    doc.addEventListener('pointercancel', this.#pointerCancel, {
      ...options,
      capture: true,
    });
    doc.addEventListener('keydown', this.#key, { ...options, capture: true });
    doc.addEventListener('scroll', this.#scroll, { ...options, capture: true });
    view?.addEventListener('scroll', this.#scroll, options);
    view?.addEventListener('resize', this.#layoutChanged, options);
    doc.fonts?.addEventListener('loadingdone', this.#layoutChanged, options);
    if (source) {
      this.#sourceObserver = new MutationObserver(this.#onSlotChange);
      this.#sourceObserver.observe(source, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: [
          'disabled',
          'aria-disabled',
          'aria-invalid',
          'style',
          'class',
          'title',
          'data-tooltip',
          'data-tooltip-overflow',
        ],
      });
      const Resize = view?.ResizeObserver;
      if (Resize) {
        this.#layoutObserver = new Resize(this.#layoutChanged);
        this.#layoutObserver.observe(source);
      }
    }
    this.#syncText();
    if (this.#visible && previous !== source) {
      if (this.#anchorReference()) this.#startPositioning();
      else this.#apply(false, 'target', true);
    }
  }

  #detachBinding(): void {
    this.#binding?.abort();
    this.#binding = undefined;
    this.#sourceObserver?.disconnect();
    this.#layoutObserver?.disconnect();
    if (this.#labelled) {
      this.#labelled.removeAttribute('aria-label');
      this.#labelled = undefined;
    }
    this.#wrapper()?.removeAttribute('data-disabled');
    this.#wrapper()?.removeAttribute('tabindex');
    this.#wrapper()?.removeAttribute('role');
    this.#wrapper()?.removeAttribute('aria-disabled');
    this.#wrapper()?.removeAttribute('aria-label');
    if (this.#described) {
      this.#removeDescription(this.#described);
      if (this.#ariaExpanded === null)
        this.#described.removeAttribute('aria-expanded');
      else this.#described.setAttribute('aria-expanded', this.#ariaExpanded);
    }
    this.#description?.remove();
    this.#description = undefined;
    this.#described = undefined;
    this.#listener = undefined;
    this.#source = undefined;
    this.#syncNativeTitle();
    this.#overTrigger = this.#overTip = this.#focused = this.#pinned = false;
  }

  #removeDescription(target: HTMLElement): void {
    const values = (target.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter((value) => value && value !== this.#describedId);
    if (values.length)
      target.setAttribute('aria-describedby', values.join(' '));
    else target.removeAttribute('aria-describedby');
  }

  #syncText(): void {
    const slot =
      this.#panel()?.querySelector<HTMLSlotElement>('slot[name=content]');
    const content = slot
      ?.assignedNodes({ flatten: true })
      .map((node) => node.textContent ?? '')
      .join(' ')
      .trim();
    const plain =
      this.#feedback ||
      this.#chartText() ||
      this.#delegateText() ||
      this.#ruleContent() ||
      this.#asyncContent ||
      this.#templateText() ||
      this.#customText() ||
      this.#formatValue() ||
      (typeof this.content === 'string' ? this.content.trim() : '');
    const fallback =
      this.#requireTruncation() && !content
        ? this.#source?.textContent?.trim()
        : undefined;
    const text = content || plain || this.#nativeTitle?.value || fallback || '';
    if (text !== this.#text) {
      const previous = this.#text;
      this.#text = text;
      if (this.#visible) this.#queue('content', this.#announcement());
      queueMicrotask(() => {
        if (this.isConnected && this.#text === text)
          this.emit('content-change', { content: text, previous });
      });
    }
    const textNode = this.#panel()?.querySelector('[data-text]');
    const drawn = content ? '' : this.#shown(text);
    if (textNode && textNode.textContent !== drawn)
      textNode.textContent = drawn;
    this.#position.syncContent(this.#panel());
    const target = this.#listener;
    if (!target) return;
    if (!this.#described) {
      this.#described = target;
      this.#ariaExpanded = target.getAttribute('aria-expanded');
    }
    this.#syncName(target);
    this.#snapshot ??= this.#currentSnapshot();
    const item = this.group ? this.item() : null;
    const type = this.#effectiveType();
    const descriptionText = [
      type !== 'default'
        ? `${this.localize.message(`tooltipType${type[0]?.toUpperCase()}${type.slice(1)}`)}.`
        : '',
      this.title.trim(),
      this.#theme.slotText(),
      this.shortcut
        ? `${this.localize.message('tooltipShortcut', { keys: formatShortcut(this.shortcut) })}.`
        : '',
      this.#spoken(text),
      item && item.size > 1
        ? this.localize.message('tooltipPosition', {
            position: item.position,
            size: item.size,
          })
        : '',
      this.image ? this.imageAlt.trim() : '',
      this.#rel.summaryText(),
      this.loading || this.#skeleton.active
        ? `${this.localize.message('tooltipLoading')}.`
        : '',
    ]
      .filter(Boolean)
      .join(' ');
    const alternative = this.renderRoot.querySelector(
      '[part=text-alternative]',
    );
    if (alternative && alternative.textContent !== descriptionText)
      alternative.textContent = descriptionText;
    if (this.pattern === 'feedback') return;
    if (descriptionText && !this.#description) {
      const description = (this.#description =
        this.ownerDocument.createElement('span'));
      description.id = this.#describedId;
      description.hidden = true;
      const root = target.getRootNode();
      (root instanceof ShadowRoot ? root : this.ownerDocument.body).append(
        description,
      );
    }
    if (this.#description && this.#description.textContent !== descriptionText)
      this.#description.textContent = descriptionText;
    const fieldHelp = this.renderRoot.querySelector('[part="field-help"]');
    if (fieldHelp) {
      if (descriptionText)
        fieldHelp.setAttribute('aria-describedby', 'tooltip-field-description');
      else fieldHelp.removeAttribute('aria-describedby');
      let fieldDescription = this.renderRoot.querySelector(
        '#tooltip-field-description',
      );
      if (!fieldDescription) {
        fieldDescription = this.ownerDocument.createElement('span');
        fieldDescription.id = 'tooltip-field-description';
        fieldDescription.setAttribute('hidden', '');
        this.renderRoot.appendChild(fieldDescription);
      }
      fieldDescription.textContent = descriptionText;
    }
    const current = (target.getAttribute('aria-describedby') ?? '')
      .split(/\s+/)
      .filter(Boolean);
    if (descriptionText && !current.includes(this.#describedId))
      target.setAttribute(
        'aria-describedby',
        [...current, this.#describedId].join(' '),
      );
    else if (!descriptionText && current.includes(this.#describedId))
      this.#removeDescription(target);
    const expanded =
      this.interactive ||
      this.#triggers('click') ||
      (this.touch === 'tap' && !this.#triggers('manual'));
    if (expanded) target.setAttribute('aria-expanded', String(this.#visible));
    else if (this.#ariaExpanded === null)
      target.removeAttribute('aria-expanded');
    else target.setAttribute('aria-expanded', this.#ariaExpanded);
  }

  #syncName(target: HTMLElement): void {
    const label = this.accessibleLabel.trim();
    if (this.#labelled && (this.#labelled !== target || !label)) {
      this.#labelled.removeAttribute('aria-label');
      this.#labelled = undefined;
    }
    if (label && (this.#labelled === target || !accessibleName(target))) {
      target.setAttribute('aria-label', label);
      this.#labelled = target;
    }
    if (!accessibleName(target) && !this.#warnedName && isTooltipDev()) {
      this.#warnedName = true;
      console.warn(
        '[war-tooltip] The trigger has no accessible name. Add text, aria-label or the accessible-label attribute.',
      );
    }
  }

  /** Locale of texts and numbers: the `locale` property, else the page language. */
  get #language(): string {
    return (
      validLocale(this.fixedLocale) ??
      validLocale(this.locale) ??
      this.localize.locale
    );
  }

  #formatValue(long = false): string {
    if (!Number.isFinite(this.value)) return '';
    return this.#rel.guard(
      'formatter',
      () => this.#valueText(long),
      String(this.value),
      false,
    );
  }

  #valueText(long: boolean): string {
    return tooltipValueText(
      {
        value: this.value,
        format: this.format,
        locale: this.#language,
        numberingSystem: this.numberingSystem,
        numberFormat: this.numberFormat,
        dateFormat: this.dateFormat,
        calendar: this.calendar,
        timeZone: this.timeZone || (this.fixedLocale ? 'UTC' : this.timeZone),
        relativeDate: this.relativeDate,
        currency: this.currency,
        unit: this.unit,
        unitSystem: this.unitSystem,
      },
      long,
    );
  }

  #templateText(): string {
    const message = validTemplate(this.messageFormat);
    return message && Number.isFinite(this.value)
      ? templateText(
          message,
          withNumbering(this.#language, this.numberingSystem),
          this.value,
        )
      : '';
  }

  /** Direction of the text: pseudo mirror, `dir`, the locale, an ancestor or the page. */
  currentDirection(): 'ltr' | 'rtl' {
    return (
      this.#explicitDirection() ??
      inheritedDirection(this) ??
      this.localize.direction
    );
  }

  #explicitDirection(): 'ltr' | 'rtl' | undefined {
    const bidi = TOOLTIP_BIDI.includes(this.bidi) ? this.bidi : 'auto';
    return resolveExplicit({
      pseudo: this.pseudoLocale,
      dir: this.getAttribute('dir') ?? (bidi === 'auto' ? null : bidi),
      text: this.#text || this.title,
      locale: this.locale,
    });
  }

  /** Direction for placement: set by the author or the locale, else the computed style. */
  directionHint(): 'ltr' | 'rtl' | undefined {
    return this.#explicitDirection();
  }

  /** Text as drawn: shortened safely and pseudo-localised; never used for speech. */
  #shown(text: string): string {
    return tooltipShownText(text, {
      maxChars: this.maxChars,
      abbreviate: this.abbreviate,
      locale: this.#language,
      pseudo: this.pseudoLocale,
    });
  }

  /** Replaces or adds messages for a language; returns the invalid keys with their problems. */
  setMessages(
    locale: string,
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const rejected = this.catalog.register(locale, catalog);
    this.requestUpdate();
    return rejected;
  }

  /** Formats a message of the catalog (plain, plural or select) in the current language. */
  formatMessage(key: string, values?: Record<string, string | number>): string {
    return this.localize.message(key, values);
  }

  /** Plural category (`one`, `few`, …) of a count in the current language. */
  pluralCategory(count: number): Intl.LDMLPluralRule {
    return pluralCategory(count, this.#language, this.pluralRules);
  }

  /** Sorts labels by the locale's rules; empty or missing labels go last. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] {
    return sortLabels(labels, this.#language, this.collator);
  }

  /** Move for an arrow key in the current direction: horizontal arrows mirror in right-to-left text. */
  arrowMove(key: string): 'previous' | 'next' | undefined {
    return arrowMove(key, this.currentDirection());
  }

  /** The spoken text: values are read with full currency and unit names. */
  #spoken(text: string): string {
    return text && text === this.#formatValue()
      ? this.#formatValue(true) || text
      : text;
  }

  #customText(): string {
    const renderer = this.renderer;
    if (typeof renderer !== 'function') return '';
    return this.#rel
      .guard('renderer', () =>
        renderer({
          content: typeof this.content === 'string' ? this.content : '',
          value: this.value,
          open: this.#visible,
        }),
      )
      .trim();
  }

  #ruleContent(): string {
    if (!this.rules) return '';
    try {
      const rules: unknown = JSON.parse(this.rules);
      if (!Array.isArray(rules)) return '';
      for (const entry of rules) {
        if (!entry || typeof entry !== 'object') continue;
        const rule = entry as {
          key?: unknown;
          value?: unknown;
          content?: unknown;
        };
        if (typeof rule.key !== 'string' || typeof rule.content !== 'string')
          continue;
        if (this.context?.[rule.key] === rule.value) return rule.content;
      }
    } catch {
      return '';
    }
    return '';
  }

  #syncContentPresentation(): void {
    const panel = this.#panel();
    if (!panel) return;
    const type = this.#effectiveType();
    panel.setAttribute('data-type', type);
    panel.dataset.size = this.size;
    panel.dataset.density = this.#theme.density;
    panel.dataset.variant = this.variant;
    panel.style.setProperty(
      '--_tip-align',
      ['start', 'center', 'end'].includes(this.textAlign)
        ? this.textAlign
        : 'start',
    );
    for (const [name, value, min, max, unit] of [
      ['--_tip-opacity', this.opacity, 0.92, 1, ''],
      ['--_tip-blur', this.blurRadius, 0, 24, 'px'],
      ['--_tip-z-index', this.zIndex, -2147483648, 2147483647, ''],
    ] as const) {
      if (typeof value === 'number' && Number.isFinite(value))
        panel.style.setProperty(
          name,
          `${Math.max(min, Math.min(max, unit || name === '--_tip-opacity' ? value : Math.trunc(value)))}${unit}`,
        );
      else panel.style.removeProperty(name);
    }
    this.#syncLocale(panel);
    panel.toggleAttribute('data-skeleton-enabled', this.skeleton);
    panel.toggleAttribute('data-skeleton-active', this.#skeleton.active);
    const placeholder = panel.querySelector<HTMLElement>('[part=skeleton]');
    if (placeholder) placeholder.hidden = !this.#skeleton.active;
    panel.setAttribute('role', this.interactive ? 'dialog' : 'tooltip');
    panel.toggleAttribute('aria-modal', false);
    const header = panel.querySelector<HTMLElement>('[data-header]');
    const icon = panel.querySelector<HTMLElement>('[data-icon]');
    const title = panel.querySelector<HTMLElement>('[data-title]');
    const shortcut = panel.querySelector<HTMLElement>('[data-shortcut]');
    if (header)
      header.hidden = !(
        this.title ||
        this.icon ||
        type !== 'default' ||
        this.shortcut ||
        panel
          .querySelector<HTMLSlotElement>('slot[name=icon]')
          ?.assignedElements().length
      );
    if (icon)
      icon.textContent =
        this.icon ||
        ((
          { info: 'i', success: '✓', warning: '!', error: '×' } as Record<
            string,
            string
          >
        )[type] ??
          '');
    if (title)
      title.textContent = this.#shown(
        this.title ||
          (type !== 'default'
            ? this.localize.message(
                `tooltipType${type[0]!.toUpperCase()}${type.slice(1)}`,
              )
            : ''),
      );
    if (shortcut) {
      shortcut.textContent = formatShortcut(this.shortcut);
      shortcut.hidden = !this.shortcut;
    }
    const image = panel.querySelector<HTMLImageElement>('[data-image]');
    const safeImage = /^(https?:|blob:|data:image\/)/i.test(this.image || '');
    if (image) {
      image.hidden = !safeImage;
      image.alt = this.imageAlt || this.localize.message('tooltipPreview');
      if (safeImage && image.getAttribute('src') !== this.image)
        image.src = this.image;
      else if (!safeImage) image.removeAttribute('src');
      image.loading = 'lazy';
    }
    const state = panel.querySelector<HTMLElement>('[data-state]');
    if (state) {
      const notice = this.#rel.statusText();
      const status =
        this.loading || this.#skeleton.active
          ? this.localize.visible('tooltipLoading')
          : [this.#actionFeedback, notice].filter(Boolean).join(' ');
      state.hidden = !status;
      if (state.textContent !== status) state.textContent = status;
    }
    const error = panel.querySelector<HTMLElement>('[data-error]');
    if (error) {
      const message = this.#asyncError || this.#rel.errorText();
      error.hidden = !message;
      if (error.textContent !== message) error.textContent = message;
    }
    const content = panel.querySelector<HTMLElement>('[data-content]');
    const maxLines = Math.max(0, Math.min(20, Math.floor(this.maxLines || 0)));
    if (content) {
      content.toggleAttribute('data-clamped', maxLines > 0 && !this.#expanded);
      content.toggleAttribute('data-scrollable', Boolean(this.maxHeight));
      content.setAttribute(
        'aria-busy',
        String(this.loading || this.#skeleton.active),
      );
      if (maxLines)
        panel.style.setProperty('--war-tooltip-max-lines', String(maxLines));
      else panel.style.removeProperty('--war-tooltip-max-lines');
      content.style.maxBlockSize = this.maxHeight || '';
    }
    const more = panel.querySelector<HTMLButtonElement>('[data-more]');
    if (more) {
      const visible = this.showMore && maxLines > 0;
      more.hidden = !visible;
      more.setAttribute('aria-expanded', String(this.#expanded));
      more.textContent = visible
        ? this.localize.visible(
            this.#expanded ? 'tooltipShowLess' : 'tooltipShowMore',
          )
        : '';
    }
    this.#position.syncContent(panel);
  }

  /** Direction, language, bidi isolation and writing mode of the drawn tooltip. */
  #syncLocale(panel: HTMLElement): void {
    const direction = this.currentDirection();
    const bidi = TOOLTIP_BIDI.includes(this.bidi) ? this.bidi : 'auto';
    const mode = TOOLTIP_WRITING_MODES.includes(this.writingMode)
      ? this.writingMode
      : 'horizontal-tb';
    panel.dir = direction;
    panel.lang = this.#language;
    panel.dataset.isolate = String(this.isolate !== false);
    for (const part of panel.querySelectorAll('[data-text], [data-title]'))
      part.setAttribute('dir', bidi);
    if (mode === 'horizontal-tb') {
      panel.removeAttribute('data-writing-mode');
      panel.style.removeProperty('writing-mode');
    } else {
      panel.dataset.writingMode = mode;
      panel.style.setProperty('writing-mode', mode);
    }
    const height =
      Number.isFinite(this.lineHeight) && this.lineHeight > 0
        ? this.lineHeight
        : scriptLineHeight(this.#language);
    if (height) panel.style.setProperty('line-height', String(height));
    else panel.style.removeProperty('line-height');
  }

  #toggleExpanded = (event: Event): void => {
    event.stopPropagation();
    this.#expanded = !this.#expanded;
    this.#syncContentPresentation();
  };

  #onActionClick = (event: MouseEvent): void => {
    const target = event
      .composedPath()
      .find(
        (node): node is HTMLElement =>
          node instanceof HTMLElement &&
          node.matches('button, a[href], [role="button"]'),
      );
    if (target && target.slot === 'actions') {
      const label =
        target.getAttribute('aria-label') ||
        target.textContent?.trim() ||
        this.localize.message('tooltipAction');
      this.#actionFeedback = this.localize.message('tooltipActionActivated', {
        action: label,
      });
      this.#syncContentPresentation();
      this.emit('action', {
        label,
        target,
      });
    }
  };

  #onPanelKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.interactive) this.#source?.focus();
    else if (this.interactive) this.#moveFocus(event);
  };

  /** Arrow keys move between the controls of an interactive tooltip, mirrored in RTL. */
  #moveFocus(event: KeyboardEvent): void {
    const panel = this.#panel();
    const active =
      this.shadowRoot?.activeElement ?? this.ownerDocument.activeElement;
    const items = [
      ...(panel?.querySelectorAll<HTMLElement>('[data-more]:not([hidden])') ??
        []),
      ...(panel
        ?.querySelector<HTMLSlotElement>('slot[name=actions]')
        ?.assignedElements({ flatten: true })
        .filter((node): node is HTMLElement =>
          node.matches('button, a[href], [role="button"]'),
        ) ?? []),
    ];
    const current = items.findIndex(
      (item) => item === active || (!!active && item.contains(active)),
    );
    const target = stepTarget(
      items,
      current,
      event.key,
      this.currentDirection(),
    );
    if (!target) return;
    event.preventDefault();
    target.focus();
  }

  #effectiveType(): WarTooltipType {
    if (
      this.pattern === 'field' &&
      this.#source?.getAttribute('aria-invalid') === 'true'
    )
      return 'error';
    return ['default', 'info', 'success', 'warning', 'error'].includes(
      this.type,
    )
      ? this.type
      : 'default';
  }

  #requireTruncation(): boolean {
    return (
      this.onlyWhenTruncated ||
      this.pattern === 'ellipsis' ||
      (this.pattern === 'table' &&
        this.#source?.hasAttribute('data-tooltip-overflow') === true)
    );
  }

  #truncated(): boolean {
    const source = this.#source;
    return (
      !!source &&
      (source.scrollWidth > source.clientWidth ||
        source.scrollHeight > source.clientHeight)
    );
  }

  #layoutChanged = (): void => {
    if (!this.#requireTruncation()) return;
    this.#syncText();
    if (!this.#truncated()) this.#request(false, 'truncation');
    else if (this.#overTrigger || this.#focused)
      this.#request(true, this.#focused ? 'focus' : 'hover');
  };

  #startPositioning(enter = false): void {
    const natural = this.#panel();
    if (!natural) return;
    this.#position.start(
      {
        natural,
        anchor: () => this.#anchorReference(),
        visible: () => this.#visible,
        missing: () => {
          this.#apply(false, 'target', true);
        },
        dismiss: () => this.#request(false, 'collision'),
        scroll: this.#scroll,
        enter: this.#enterTip,
        leave: this.#leaveTip,
        positioned: (position) => {
          const previous = this.#positionDetail;
          if (
            previous?.x === position.x &&
            previous.y === position.y &&
            previous.placement === position.placement &&
            previous.middleware.join() === position.middleware.join()
          )
            return;
          this.#positionDetail = position;
          if (this.debug) this.requestUpdate();
          queueMicrotask(() => {
            if (this.#visible && this.#positionDetail === position)
              this.emit<WarTooltipPositionDetail>('position', {
                ...position,
                middleware: [...position.middleware],
              });
          });
        },
      },
      enter,
    );
  }

  #apply(next: boolean, cause: WarTooltipCause, force = false): boolean {
    if (this.#emitting || !this.isConnected || next === this.#visible)
      return false;
    if (
      next &&
      (!this.#anchorReference() ||
        (this.#requireTruncation() && !this.#truncated()) ||
        !this.#hasContent())
    ) {
      this.#writeOpen(false);
      return false;
    }
    const detail = { open: next, cause, target: this.#source ?? null };
    this.#emitting = true;
    let allowed = true;
    try {
      if (!force)
        allowed = this.emit(
          next ? 'before-show' : 'before-hide',
          { ...detail },
          { cancelable: true },
        );
    } finally {
      this.#emitting = false;
    }
    if (!allowed || !this.isConnected) {
      this.#writeOpen(this.#visible);
      return false;
    }
    this.#clearDelay();
    this.#visible = next;
    this.#writeOpen(next);
    this.#syncText();
    if (next) {
      if (cause === 'hover')
        this.#releaseGroup = warmGroup(
          this.ownerDocument,
          this.group,
          milliseconds(this.warmup, 700),
        );
      this.#startPositioning(true);
      if (this.interactive && cause !== 'hover')
        queueMicrotask(() => {
          if (!this.#visible) return;
          const slot = this.#panel()?.querySelector<HTMLSlotElement>(
            'slot[name="content"]',
          );
          const assigned = slot?.assignedElements({ flatten: true }) ?? [];
          const focusable =
            assigned
              .flatMap((element) => [
                ...(element.matches(
                  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
                )
                  ? [element]
                  : []),
                ...Array.from(
                  element.querySelectorAll<HTMLElement>(
                    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
                  ),
                ),
              ])
              .find(
                (element): element is HTMLElement =>
                  element instanceof HTMLElement,
              ) ??
            this.#panel()?.querySelector<HTMLElement>(
              'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
            );
          (focusable ?? this.#panel())?.focus();
        });
      this.#queue('open', this.#announcement());
    } else {
      if (cause !== 'focus' && this.#focusInTip()) {
        this.#returning = true;
        this.#source?.focus();
        this.#returning = false;
      }
      this.#queue(
        'open',
        this.announceLevel === 'detailed'
          ? this.localize.message('tooltipClosed')
          : '',
      );
      this.#pinned = false;
      this.#releaseGroup?.();
      this.#releaseGroup = undefined;
      this.#position.stop(true, true);
      this.#positionDetail = null;
      if (this.#feedback) {
        this.#rel.clock.clearTimeout(this.#feedbackTimer);
        this.#feedback = '';
        this.#syncText();
      }
    }
    const revision = ++this.#stateRevision;
    queueMicrotask(() => {
      if (
        revision === this.#stateRevision &&
        this.isConnected &&
        this.#visible === next
      ) {
        if (next) {
          this.#stats.opens++;
          this.#stats.byCause[cause] = (this.#stats.byCause[cause] ?? 0) + 1;
        }
        this.emit(next ? 'show' : 'hide', detail);
        if (next && this.interaction)
          this.emit<WarTooltipInteractionDetail>('interaction', {
            cause,
            opens: this.#stats.opens,
          });
      }
    });
    return true;
  }

  #hasContent(): boolean {
    return (
      !!this.#description?.textContent ||
      !!this.#panel()?.querySelector('[data-text]')?.textContent ||
      !!this.#panel()
        ?.querySelector<HTMLSlotElement>('slot[name=content]')
        ?.assignedNodes({ flatten: true }).length ||
      Boolean(this.title || this.image || this.loading || this.#asyncError) ||
      this.#rel.hasStateContent() ||
      this.#theme.hasEmptyContent() ||
      Boolean(this.#panel()?.querySelector('[slot="actions"]'))
    );
  }

  #writeOpen(value: boolean): void {
    if (value === this.#open) return;
    const old = this.#open;
    this.#open = value;
    this.requestUpdate('open', old);
  }

  #request(next: boolean, cause: WarTooltipCause): boolean {
    if (this.#emitting) return false;
    if (!this.isConnected || !this.hasUpdated) {
      this.open = next;
      return true;
    }
    if (next === this.#visible) return false;
    if (this.controlled) {
      this.emit('open-request', {
        open: next,
        cause,
        target: this.#source ?? null,
      });
      return this.#visible === next;
    }
    return this.#apply(next, cause);
  }

  #triggers(mode: string): boolean {
    const selected = words(this.trigger, defaultTriggers);
    return mode === 'manual'
      ? selected.has(mode)
      : selected.has(mode) && !selected.has('manual');
  }

  #dismisses(mode: string): boolean {
    return words(this.dismissOn, defaultDismissal).has(mode);
  }

  #clearDelay(): void {
    this.#rel.clock.clearTimeout(this.#timer);
    this.#timer = undefined;
  }

  #delay(next: boolean, duration: number, cause: WarTooltipCause): void {
    this.#clearDelay();
    if (duration)
      this.#timer = this.#rel.clock.setTimeout(
        () => this.#request(next, cause),
        duration,
      );
    else this.#request(next, cause);
  }

  #enterTrigger = (event: PointerEvent): void => {
    if (event.pointerType === 'touch' || !this.#triggers('hover')) return;
    this.#overTrigger = true;
    if (this.followCursor && !this.#focused) {
      this.#position.pointer(event, true);
      if (this.#visible) this.#startPositioning();
    }
    this.#delay(
      true,
      isWarm(this.ownerDocument, this.group)
        ? 0
        : milliseconds(this.openDelay, 400),
      'hover',
    );
  };

  #leaveTrigger = (event: PointerEvent): void => {
    if (event.pointerType === 'touch' || !this.#overTrigger) return;
    this.#overTrigger = false;
    this.#maybeClose('hover', milliseconds(this.closeDelay, 120));
  };

  #enterTip = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    this.#overTip = true;
    this.#clearDelay();
  };

  #leaveTip = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    this.#overTip = false;
    if (this.#triggers('hover'))
      this.#maybeClose('hover', milliseconds(this.closeDelay, 120));
  };

  #focusTrigger = (event: FocusEvent): void => {
    if (this.#returning) return;
    const focusTarget = event
      .composedPath()
      .find((target): target is Element => target instanceof Element);
    const visibleFocus = focusTarget?.matches(':focus-visible') ?? false;
    if (
      (!this.#triggers('focus') &&
        !(this.#triggers('longpress') && visibleFocus)) ||
      (this.focusVisibleOnly && !visibleFocus) ||
      this.#rel.clock.now() - this.#recentTouch < 750
    )
      return;
    this.#focused = true;
    if (this.#position.clearPointer() && this.#visible)
      this.#startPositioning();
    this.#clearDelay();
    this.#request(true, 'focus');
  };

  #blurTrigger = (event: FocusEvent): void => {
    if (
      !this.#focused ||
      (this.pattern === 'field' &&
        this.renderRoot.querySelector('[part="field-help"]') ===
          event.relatedTarget) ||
      (event.relatedTarget instanceof Node &&
        this.#listener &&
        isComposedAncestor(this.#listener, event.relatedTarget))
    )
      return;
    this.#focused = false;
    this.#maybeClose('focus', 0);
  };

  #maybeClose(cause: WarTooltipCause, delay: number): void {
    if (!this.#overTip && !this.#overTrigger && !this.#focused && !this.#pinned)
      this.#delay(false, delay, cause);
  }

  #click = (event: MouseEvent): void => {
    if (
      this.#rel.clock.now() <= this.#suppressClickUntil &&
      (event.detail > 0 ||
        ('pointerType' in event && event.pointerType === 'touch'))
    ) {
      this.#suppressClickUntil = -Infinity;
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const pointer = 'pointerType' in event ? event.pointerType : '';
    // WebKit may label the compatibility click as a mouse click after a touch pointerdown.
    const touch =
      pointer === 'touch' ||
      (event.detail > 0 && this.#rel.clock.now() - this.#recentTouch < 750);
    if (this.#dismisses('activation') && this.#visible) {
      this.#dismiss('activation');
      return;
    }
    if (
      !this.#triggers('click') &&
      (!touch ||
        this.touch !== 'tap' ||
        this.#triggers('longpress') ||
        this.#triggers('manual'))
    )
      return;
    const next = !(
      this.#visible &&
      (this.#pinned || (!this.#overTrigger && !this.#focused))
    );
    this.#pinned = next;
    this.#clearDelay();
    this.#request(next, touch ? 'touch' : 'click');
  };

  #pointerDown = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch') {
      this.#recentTouch = -Infinity;
      return;
    }
    this.#recentTouch = this.#rel.clock.now();
    if (!this.#triggers('longpress') || (!event.isPrimary && this.#press))
      return;
    this.#endPress(false);
    const press: TouchPress = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      opened: false,
    };
    this.#press = press;
    this.#pressTimer = setTimeout(
      () => {
        if (this.#press !== press) return;
        if (this.#request(true, 'longpress') || this.#visible) {
          press.opened = true;
          this.#suppressClickUntil = this.#rel.clock.now() + 800;
          this.ownerDocument.defaultView?.navigator.vibrate?.(10);
        }
      },
      milliseconds(this.longPressDelay, 500),
    );
  };

  #pointerMove = (event: PointerEvent): void => {
    if (
      this.followCursor &&
      this.#overTrigger &&
      !this.#focused &&
      event.pointerType !== 'touch'
    )
      this.#position.pointer(event);
    if (
      this.#press?.id === event.pointerId &&
      Math.hypot(event.clientX - this.#press.x, event.clientY - this.#press.y) >
        10
    )
      this.#endPress(true);
  };

  #pointerUp = (event: PointerEvent): void => {
    if (this.#press?.id === event.pointerId) this.#endPress(true);
  };

  #pointerCancel = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') this.#recentTouch = -Infinity;
    if (this.#press?.id === event.pointerId) this.#endPress(true);
  };

  #contextMenu = (event: MouseEvent): void => {
    if (this.#press) event.preventDefault();
  };

  #endPress(close: boolean): void {
    clearTimeout(this.#pressTimer);
    if (this.#press?.opened) {
      this.#suppressClickUntil = this.#rel.clock.now() + 800;
      if (close) this.#request(false, 'longpress');
    }
    this.#press = undefined;
  }

  #outside = (event: PointerEvent): void => {
    if (!this.#dismisses('outside')) return;
    const path = event.composedPath();
    const panel = this.#position.panel ?? this.#panel();
    if (
      (!this.#listener || !path.includes(this.#listener)) &&
      (!panel || !path.includes(panel)) &&
      !path.includes(this)
    )
      this.#dismiss('outside');
  };

  #overlay(): HTMLElement | undefined {
    return tooltipAncestor(
      this.#source ?? this,
      (element): element is HTMLElement =>
        element instanceof HTMLElement && element.matches('dialog, [popover]'),
    );
  }

  #key = (event: KeyboardEvent): void => {
    if (
      event.defaultPrevented ||
      event.key !== 'Escape' ||
      event.repeat ||
      !this.#dismisses('escape')
    )
      return;
    const overlay = this.#overlay();
    if (overlay && this.#visible) {
      const currentOverlay = event
        .composedPath()
        .find(
          (target) =>
            target instanceof HTMLElement &&
            target.matches('dialog, [popover]'),
        );
      if (currentOverlay !== overlay) return;
      event.preventDefault();
      event.stopPropagation();
    }
    this.#dismiss('escape');
  };

  #scroll = (event: Event): void => {
    if (!this.#dismisses('scroll')) return;
    const target = event.target;
    const source = this.#anchorReference();
    if (
      target &&
      (target === this.ownerDocument.defaultView ||
        target === this.ownerDocument ||
        (source instanceof HTMLElement && isComposedAncestor(target, source)) ||
        (!!source &&
          'contextElement' in source &&
          !!source.contextElement &&
          isComposedAncestor(target, source.contextElement)))
    )
      this.#dismiss('scroll');
  };

  #dismiss(cause: WarTooltipCause): void {
    this.#clearDelay();
    this.#endPress(false);
    this.#pinned = this.#focused = this.#overTrigger = this.#overTip = false;
    this.#request(false, cause);
    if (this.interactive && cause === 'escape') this.#source?.focus();
  }
}

defineWarElement('tooltip', WarTooltip);

declare global {
  interface HTMLElementTagNameMap {
    'war-tooltip': WarTooltip;
  }
}
