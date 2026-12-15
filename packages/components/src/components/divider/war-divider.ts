import { css, html, type CSSResultGroup, type PropertyValues } from 'lit';
import { nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { syncDecorative } from '../../base/decorative.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { clamp, enumOr } from '../../base/variants.js';
import {
  BREAKPOINTS,
  CONTEXTS,
  CONTEXT_PRESETS,
  isBreakpoint,
  keyboardValue,
  parseResponsive,
  resizeLimits,
  resolveResponsive,
  type ResponsiveRule,
  type WarDividerBreakpoint,
  type WarDividerContext,
} from './divider-contexts.js';
import { devWarn } from '../../base/dev-warn.js';
import { Messages, type MessageValues } from '@warlockcode/warui-core';
import { detectDirection, resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import { formatDate, formatNumber } from '@warlockcode/warui-core/i18n/formatters';
import { normalizeDigits } from '@warlockcode/warui-core/i18n/digits';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  FrameMeter,
  LazyFeature,
  classifyItems,
  limitItems,
  observeResize,
  observeVisible,
  systemClock,
  type WarDividerDiagnostics,
  type WarDividerFrameReport,
  type WarDividerLimitMethod,
} from './reliability.js';
import { en as dividerEnglish } from '@warlockcode/warui-core/i18n/messages/divider';
import { registerMessages } from '../../base/messages.js';

registerMessages('divider', 'en', dividerEnglish);

const SAMPLING_METHODS: Record<string, WarDividerLimitMethod> = {
  window: 'windowing',
  sample: 'sampling',
  aggregate: 'aggregate',
};

const ANNOUNCE_LEVELS = ['off', 'minimal', 'verbose'] as const;
const TEXT_ALTERNATIVES = ['none', 'visible', 'sr-only'] as const;
const MOTIONS = ['auto', 'reduce', 'full'] as const;
const ANNOUNCE_DELAY = 150;
const MAX_CHANGES = 3;

export type WarDividerAnnounceLevel = (typeof ANNOUNCE_LEVELS)[number];
export type WarDividerTextAlternative = (typeof TEXT_ALTERNATIVES)[number];
export type WarDividerMotion = (typeof MOTIONS)[number];

/** One documented key of the divider; published for help screens. */
export interface WarDividerKeyBinding {
  /** Key name as in `KeyboardEvent.key`, with Space written as `Space`. */
  key: string;
  /** Stable action id reported in `war-divider-key`. */
  action: 'toggle' | 'action' | 'dismiss-tooltip' | 'move-focus';
  /** Control that owns the key. */
  control: 'toggle' | 'action' | 'tooltip' | 'any';
  /** Help text for the key. */
  description: string;
}

/** Pointer-only behaviour and the keyboard or button path that replaces it. */
export interface WarDividerKeyboardAlternative {
  pointer: string;
  alternative: string;
  control: 'toggle' | 'action' | 'tooltip';
}

/**
 * Every key the divider responds to. Only Enter, Space, Escape and Tab are
 * used, all named keys, so international layouts and IME input are unaffected,
 * and no browser or assistive-technology shortcut is taken over.
 */
export const WAR_DIVIDER_KEYMAP: readonly WarDividerKeyBinding[] = [
  {
    key: 'Enter',
    action: 'toggle',
    control: 'toggle',
    description: 'Expand or collapse the section.',
  },
  {
    key: 'Space',
    action: 'toggle',
    control: 'toggle',
    description: 'Expand or collapse the section.',
  },
  {
    key: 'Enter',
    action: 'action',
    control: 'action',
    description: 'Activate the divider action.',
  },
  {
    key: 'Space',
    action: 'action',
    control: 'action',
    description: 'Activate the divider action.',
  },
  {
    key: 'Escape',
    action: 'dismiss-tooltip',
    control: 'tooltip',
    description: 'Dismiss the details without moving focus.',
  },
  {
    key: 'Tab',
    action: 'move-focus',
    control: 'any',
    description: 'Move focus to the next control; focus is never trapped.',
  },
];

const THEMES = ['light', 'dark', 'high-contrast'] as const;
const DENSITIES = ['compact', 'normal', 'comfortable'] as const;
const ORIENTATIONS = ['horizontal', 'vertical'] as const;
const LINE_STYLES = ['solid', 'dashed', 'dotted', 'double'] as const;
const INSETS = ['none', 'start', 'both'] as const;
const SPACINGS = ['none', 'xs', 'sm', 'md', 'lg', 'xl'] as const;
const THICKNESS_TOKENS = { thin: 1, medium: 2, thick: 4 } as const;
const MAX_THICKNESS = 64;

export interface WarDividerItem {
  label?: string;
  tone?: string;
  /** Hidden items are not rendered and not counted in `aria-setsize`. */
  hidden?: boolean;
}

/** Item as exposed to assistive technology. */
export interface WarDividerItemState {
  name: string;
  position: number;
  size: number;
  tone: string | undefined;
}
export type WarDividerLabelPosition = 'start' | 'center' | 'end';
export type WarDividerLabelOrientation = 'upright' | 'rotated';
export type WarDividerOffset = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type WarDividerOrientation = (typeof ORIENTATIONS)[number];
export type WarDividerLineStyle = (typeof LINE_STYLES)[number];
export type WarDividerGradient = 'none' | 'fade' | 'fade-start' | 'fade-end';
export type WarDividerInset = (typeof INSETS)[number];
export type WarDividerSpacing = (typeof SPACINGS)[number];
export type WarDividerCap = 'butt' | 'round';
export type WarDividerPattern = 'none' | 'wavy' | 'zigzag' | 'unread';
export type WarDividerAlign = 'start' | 'center' | 'end';
export type WarDividerSelfAlign = 'start' | 'center' | 'end' | 'stretch';
export type WarDividerVariant = 'line' | 'text';
export type { WarDividerBreakpoint, WarDividerContext };

const VARIANTS = ['line', 'text'] as const;
const SELF_ALIGNS = ['start', 'center', 'end', 'stretch'] as const;

/** Parses `thin | medium | thick` or a non-negative number with optional `px`; returns CSS or undefined. */
export function parseThickness(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (text in THICKNESS_TOKENS)
    return `calc(var(--war-border-width) * ${THICKNESS_TOKENS[text as keyof typeof THICKNESS_TOKENS]})`;
  const match = /^(\d+(?:\.\d+)?)(?:px)?$/.exec(text);
  if (!match) return undefined;
  return `${clamp(Number(match[1]), 0, MAX_THICKNESS)}px`;
}

/** Parses a length such as `120`, `120px`, `50%`, `8rem`; returns CSS or undefined. */
export function parseLength(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const match = /^(\d+(?:\.\d+)?)(px|%|rem|em)?$/.exec(value.trim());
  if (!match) return undefined;
  const amount = Number(match[1]);
  const unit = match[2] ?? 'px';
  return `${unit === '%' ? clamp(amount, 0, 100) : amount}${unit}`;
}

/**
 * Line that separates content, horizontal or vertical.
 * @tag war-divider
 * @attr {WarDividerOrientation} orientation - `horizontal | vertical`; invalid values fall back to `horizontal`.
 * @attr {WarDividerLineStyle} line-style - `solid | dashed | dotted | double`; invalid values fall back to `solid`.
 * @attr {string} thickness - `thin | medium | thick` or pixels (`3`, `3px`); invalid values are ignored.
 * @attr {string} length - Fixed or percent length (`120px`, `50%`); invalid values are ignored.
 * @attr {WarDividerAlign} align - Placement of a shorter line: `start | center | end`.
 * @attr {string} tone - Colour role from the shared vocabulary; defaults to a subtle border colour.
 * @attr {number} opacity - Line opacity from 0 to 1; invalid values are ignored.
 * @attr {WarDividerGradient} gradient - `none | fade | fade-start | fade-end`.
 * @attr {WarDividerInset} inset - `none | start | both`; indents the line from the inline start or both sides.
 * @attr {WarDividerSpacing} spacing - Space around the line: `none | xs | sm | md | lg | xl`.
 * @attr {WarDividerCap} cap - `butt | round`.
 * @attr {WarDividerPattern} pattern - `none | wavy | zigzag | unread`; `unread` styles a new-messages marker with the danger tone.
 * @attr {boolean} hairline - One device pixel, crisp at any density.
 * @attr {boolean} draw-in - Draws the line in when it enters the viewport; instant under reduced motion.
 * @attr {string} label - Text label shown on the line; truncates with an ellipsis.
 * @attr {WarDividerLabelPosition} label-position - `start | center | end`; invalid values fall back to `center`.
 * @attr {WarDividerOffset} label-offset - Spacing token between the label and the line start; invalid values are ignored.
 * @attr {boolean} label-background - Surface-coloured label background so the line looks cut.
 * @attr {WarDividerLabelOrientation} label-orientation - `upright | rotated` on vertical dividers.
 * @attr {string} heading - Heading level `1`-`6`; renders the label as a section title.
 * @attr {string} action - Text of an action button; fires `war-divider-action`.
 * @attr {number} count - Counted label, announced politely when it changes.
 * @attr {string} date - ISO date shown as a locale-aware label (`Today`, `Yesterday`).
 * @attr {string} locale - BCP 47 locale for labels, dates and numbers; defaults to `lang` or the page.
 * @attr {string} numbering-system - Numbering system such as `arab` or `deva`.
 * @attr {string} calendar - Optional Intl calendar for dates.
 * @attr {string} time-zone - Optional IANA time zone for dates.
 * @attr {string} currency - ISO currency code for numeric labels.
 * @attr {string} unit - Intl unit identifier for numeric labels.
 * @attr {string} unit-system - `metric | imperial`; converts a supported unit for display only.
 * @attr {string} writing-mode - CSS writing mode for the label.
 * @attr {string} pseudo-locale - `off | expand | mirror | full`; visual stress mode for localization QA.
 * @attr {string} bidi - `isolate | plaintext | none`; label text is isolated by default.
 * @prop {Intl.NumberFormatOptions} numberFormat - Locale-aware number formatting options.
 * @fires {CustomEvent<{locale:string,direction:string}>} war-localechange - Effective locale or direction changed.
 * @attr {boolean} collapsible - Label becomes a toggle; exposes `aria-expanded` and fires `war-divider-toggle`.
 * @attr {boolean} expanded - Collapsible state, defaults to true.
 * @attr {number} max-lines - Wraps the label onto at most this many lines (1-6); overflow is exposed in the title.
 * @attr {string} theme - `light | dark | auto | high-contrast`; scopes the theme to this divider (mirrors `data-war-theme`). `auto` and invalid values inherit.
 * @attr {string} density - `compact | normal | comfortable`; scopes the density (mirrors `data-war-density`). Invalid values inherit.
 * @attr {string} size - `sm | md | lg`; scales the label text. Invalid values fall back to `md`.
 * @attr {string} data-state - Reflected state: space separated `empty | labelled | collapsed | expanded`; also exposed as `:state()`.
 * @attr {WarDividerContext} for - Layout context preset: `list | menu | toolbar | section | form | table`. `list` hides the divider after the last item, `menu` and `toolbar` also hide it at the edges, `toolbar` is vertical, `table` is decorative (`role="none"`). Context spacing applies while `spacing` is `none`. Invalid values are ignored.
 * @attr {WarDividerBreakpoint} hide-below - Hides the divider below `sm | md | lg | xl` (640, 768, 1024, 1280 px). Invalid values are ignored.
 * @attr {string} responsive - Orientation rules by breakpoint, for example `vertical md:horizontal`. The unprefixed entry is the base rule; invalid entries are ignored.
 * @attr {boolean} resizable - Turns the divider into a focusable splitter handle (`role="separator"` with `aria-valuenow`); arrows, Page keys, Home and End change the value, dragging works with pointer and touch.
 * @attr {number} value - Resizable position between `min` and `max`; defaults to the middle and is clamped.
 * @attr {number} min - Resizable lower limit, default 0.
 * @attr {number} max - Resizable upper limit, default 100.
 * @attr {number} step - Resizable keyboard step, default 1.
 * @attr {WarDividerVariant} variant - `line | text`; `text` draws the decorative text token `--war-divider-text` instead of a line. Invalid values fall back to `line`.
 * @attr {WarDividerSelfAlign} self-align - Alignment of the divider as a flex or grid child: `start | center | end | stretch`. Invalid values are ignored.
 * @fires {CustomEvent<{value:number}>} war-resize-start - A resizable drag started.
 * @fires {CustomEvent<{value:number}>} war-resize - The resizable value changed by keyboard or drag.
 * @fires {CustomEvent<{value:number}>} war-resize-end - A resizable drag ended.
 * @cssprop --war-divider-text - Content of the `text` variant, for example `'* * *'`.
 * @cssprop --war-divider-text-spacing - Letter spacing of the `text` variant.
 * @attr {boolean} decorative - Hides the line from assistive tools (`role=none`, `aria-hidden`). Default false: a labelled or plain divider is exposed as a separator.
 * @attr {string} print-mode - `auto | hide | black`; `hide` omits the line in print, `black` prints it in black.
 * @attr {string} surface - `auto | strong`; `strong` uses the stronger border token for busy surfaces.
 * @attr {boolean} hide-when-empty - Hides the divider when the previous or next sibling is missing or empty.
 * @attr {number} render-budget - Frame budget in ms for `perf`; default 16.
 * @attr {boolean} test-hooks - Adds `data-testid` hooks and records `eventLog`.
 * @attr {string} fixed-locale - Pins the locale for identical output everywhere.
 * @attr {string} resize-mode - `observe | off`.
 * @attr {number} min-size - Width in px below which the compact layout applies.
 * @attr {boolean} invalid - Shows the invalid-data state.
 * @attr {string} empty-content - Text shown for an empty `items` list.
 * @attr {boolean} lazy-parts - Creates the item list only when visible.
 * @attr {boolean} lazy - Loads rare features on first use.
 * @attr {boolean} diagnose - Collects local diagnostics.
 * @attr {number} max-points - Largest number of items drawn; 0 is unlimited.
 * @attr {string} sampling - `window | sample | aggregate`.
 * @attr {number} window-start - First item of the window.
 * @attr {boolean} animate-updates - Animates updates; false makes the divider static.
 * @attr {boolean} loading - Shows a skeleton line and sets `aria-busy`.
 * @attr {string} announce-level - `off | minimal | verbose`; how much is announced through the single polite live region. Defaults to `minimal`.
 * @attr {string} text-alternative - `none | visible | sr-only`; renders the description as text, visible or only for assistive technology. Defaults to `none`.
 * @attr {string} motion - `auto | reduce | full`; `auto` follows the system preference. Defaults to `auto`.
 * @attr {boolean} show-on-focus - Shows the tooltip when the label control gains focus. Defaults to true.
 * @attr {boolean} touch-targets - Enlarges the toggle and action to at least 44 CSS pixels and lets the label wrap.
 * @fires {CustomEvent<{type:string}>} war-divider-interaction - Plain, telemetry-free report of each toggle or action, after the specific event.
 * @fires {CustomEvent<{key:string,action:string}>} war-divider-key - A documented key was pressed on a control.
 * @slot tooltip - Text used as the label tooltip.
 * @slot - Rich label content.
 * @slot icon - Icon beside the label.
 * @slot action - Custom action content.
 * @fires {CustomEvent<{error:unknown,message:string}>} war-divider-error - The items provider or label formatter failed; the last good items stay.
 * @fires {CustomEvent<{width:number,height:number,compact:boolean}>} war-divider-size - The container size changed.
 * @fires {CustomEvent<{feature:string,state:string}>} war-divider-feature-state - A lazily loaded feature changed state.
 * @fires {CustomEvent<Record<string, never>>} war-divider-action - The action button was activated.
 * @fires {CustomEvent<{expanded:boolean}>} war-divider-toggle - The collapsible state changed.
 * @csspart label - Label wrapper.
 * @csspart icon - Icon slot wrapper.
 * @csspart text - Label text.
 * @csspart action - Action button.
 * @csspart toggle - Collapsible toggle button.
 * @csspart line - The drawn line.
 * @csspart tooltip - Details shown on hover or focus.
 * @csspart description - Text alternative of the divider.
 * @cssprop --war-divider-color - Custom line colour.
 * @cssprop --war-divider-duration - Draw-in duration.
 * @cssprop --war-divider-gap - Space around the divider.
 * @cssprop --war-divider-label-gap - Space between label and line.
 * @cssprop --war-divider-label-color - Label colour.
 * @cssprop --war-divider-label-font-size - Label font size.
 * @cssprop --war-divider-label-font-weight - Label font weight.
 * @cssprop --war-divider-label-background - Label background when `label-background` is set.
 * @cssprop --war-divider-label-radius - Label corner radius.
 * @cssprop --war-divider-label-padding - Label inline padding.
 */
export class WarDivider extends WarElement {
  static override properties = {
    orientation: { reflect: true },
    locale: { reflect: true },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    numberFormat: { attribute: false },
    calendar: { reflect: true },
    timeZone: { attribute: 'time-zone', reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    unitSystem: { attribute: 'unit-system', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    pseudoLocale: { attribute: 'pseudo-locale', reflect: true },
    bidi: { reflect: true },
    lineStyle: { attribute: 'line-style', reflect: true },
    thickness: { reflect: true },
    length: { reflect: true },
    align: { reflect: true },
    tone: { reflect: true },
    opacity: { reflect: true },
    gradient: { reflect: true },
    inset: { reflect: true },
    spacing: { reflect: true },
    cap: { reflect: true },
    hairline: { type: Boolean, reflect: true },
    drawIn: { type: Boolean, attribute: 'draw-in', reflect: true },
    label: { reflect: true },
    labelPosition: { attribute: 'label-position', reflect: true },
    labelOffset: { attribute: 'label-offset', reflect: true },
    decorative: { type: Boolean, reflect: true },
    printMode: { attribute: 'print-mode', reflect: true },
    surface: { reflect: true },
    hideWhenEmpty: {
      type: Boolean,
      attribute: 'hide-when-empty',
      reflect: true,
    },
    pattern: { reflect: true },
    loading: { type: Boolean, reflect: true },
    items: { attribute: false },
    theme: { reflect: true },
    density: { reflect: true },
    size: { reflect: true },
    labelBackground: {
      type: Boolean,
      attribute: 'label-background',
      reflect: true,
    },
    labelOrientation: { attribute: 'label-orientation', reflect: true },
    heading: { reflect: true },
    action: { reflect: true },
    count: { reflect: true },
    date: { reflect: true },
    collapsible: { type: Boolean, reflect: true },
    expanded: { type: Boolean, reflect: true },
    maxLines: { attribute: 'max-lines', reflect: true },
    for: { reflect: true },
    hideBelow: { attribute: 'hide-below', reflect: true },
    responsive: { reflect: true },
    resizable: { type: Boolean, reflect: true },
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    step: { type: Number },
    variant: { reflect: true },
    selfAlign: { attribute: 'self-align', reflect: true },
    announceLevel: { attribute: 'announce-level', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    motion: { reflect: true },
    showOnFocus: { type: Boolean, attribute: 'show-on-focus', reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    changeSummary: { state: true },
    tooltipOpen: { state: true },
    hasSlotted: { state: true },
    tooltip: { state: true },
    drawn: { state: true },
    pixelRatio: { state: true },
    renderBudget: { type: Number, attribute: 'render-budget' },
    testHooks: { type: Boolean, attribute: 'test-hooks', reflect: true },
    fixedLocale: { attribute: 'fixed-locale' },
    resizeMode: { attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    invalid: { type: Boolean, reflect: true },
    emptyContent: { attribute: 'empty-content' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    lazy: { type: Boolean },
    diagnose: { type: Boolean },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { reflect: true },
    windowStart: { type: Number, attribute: 'window-start' },
    animateUpdates: { type: Boolean, attribute: 'animate-updates' },
    clock: { attribute: false },
    itemsProvider: { attribute: false },
    labelFormatter: { attribute: false },
    partsReady: { state: true },
    providing: { state: true },
    failure: { state: true },
    paused: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: block;
        --war-divider-line: var(
          --war-divider-color,
          var(--war-color-border-subtle)
        );
        --war-divider-size: var(--war-border-width);
        margin-block: var(--war-divider-gap, 0);
        padding-inline: var(--war-divider-inset-start, 0)
          var(--war-divider-inset-end, 0);
      }
      :host([orientation='vertical']) {
        display: inline-flex;
        align-self: stretch;
        min-block-size: 1em;
        margin-block: 0;
        margin-inline: var(--war-divider-gap, 0);
        padding-inline: 0;
        padding-block: var(--war-divider-inset-start, 0)
          var(--war-divider-inset-end, 0);
      }
      :host([tone='primary']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-primary));
      }
      :host([tone='success']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-success));
      }
      :host([tone='warning']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-warning));
      }
      :host([tone='danger']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-danger));
      }
      :host([tone='info']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-info));
      }
      :host([tone='neutral']) {
        --war-divider-line: var(
          --war-divider-color,
          var(--war-color-border-subtle)
        );
      }
      [part='line'] {
        inline-size: var(--war-divider-length, 100%);
        margin-inline: var(--war-divider-align-start, auto)
          var(--war-divider-align-end, auto);
        border: 0;
        border-block-start: var(--war-divider-size)
          var(--war-divider-style, solid) var(--war-divider-line);
        opacity: var(--war-divider-opacity, 1);
      }
      :host([line-style='double']) [part='line'] {
        border-block-start-width: calc(var(--war-divider-size) * 3);
      }
      :host([orientation='vertical']) [part='line'] {
        inline-size: 0;
        block-size: var(--war-divider-length, 100%);
        margin: var(--war-divider-align-start, auto) 0
          var(--war-divider-align-end, auto);
        border-block-start: 0;
        border-inline-start: var(--war-divider-size)
          var(--war-divider-style, solid) var(--war-divider-line);
      }
      :host([orientation='vertical'][line-style='double']) [part='line'] {
        border-inline-start-width: calc(var(--war-divider-size) * 3);
      }
      :host([data-compact]) [part='icon'],
      :host([data-compact]) [part='action'] {
        display: none;
      }
      :host([data-compact]) [part='text'] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-inline-size: 100%;
      }
      :host([data-static]) *,
      :host([data-static]) *::before,
      :host([data-static]) *::after {
        animation: none !important;
        transition: none !important;
      }
      [part='state'],
      [part='summary'],
      [part='error'] {
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface-muted, inherit);
      }
      :host([data-compact]) [part='summary'] {
        display: none;
      }
      :host([align='start']) {
        --war-divider-align-start: 0;
        --war-divider-align-end: auto;
      }
      :host([align='end']) {
        --war-divider-align-start: auto;
        --war-divider-align-end: 0;
      }
      :host([gradient='fade']) [part='line'] {
        mask-image: linear-gradient(
          to right,
          transparent,
          var(--war-color-on-surface) 25%,
          var(--war-color-on-surface) 75%,
          transparent
        );
      }
      :host([gradient='fade-start']) [part='line'] {
        mask-image: linear-gradient(
          to right,
          transparent,
          var(--war-color-on-surface) 60%
        );
      }
      :host([gradient='fade-end']) [part='line'] {
        mask-image: linear-gradient(
          to right,
          var(--war-color-on-surface) 40%,
          transparent
        );
      }
      :host([gradient][orientation='vertical']) [part='line'] {
        mask-image: linear-gradient(
          to bottom,
          transparent,
          var(--war-color-on-surface) 25%,
          var(--war-color-on-surface) 75%,
          transparent
        );
      }
      :host([gradient='fade-start'][orientation='vertical']) [part='line'] {
        mask-image: linear-gradient(
          to bottom,
          transparent,
          var(--war-color-on-surface) 60%
        );
      }
      :host([gradient='fade-end'][orientation='vertical']) [part='line'] {
        mask-image: linear-gradient(
          to bottom,
          var(--war-color-on-surface) 40%,
          transparent
        );
      }
      :host([cap='round']) [part='line'] {
        border-radius: var(--war-radius-full);
      }
      :host([pattern='wavy']) [part='line'],
      :host([pattern='zigzag']) [part='line'] {
        border: 0;
        block-size: calc(var(--war-divider-size) * 6);
        background-color: transparent;
        background-size: calc(var(--war-divider-size) * 12) 100%;
        background-repeat: repeat-x;
      }
      :host([pattern='wavy']) [part='line'] {
        background-image: radial-gradient(
          circle at 50% 100%,
          transparent calc(50% - var(--war-divider-size)),
          var(--war-divider-line) calc(50% - var(--war-divider-size)) 50%,
          transparent 50%
        );
      }
      :host([pattern='zigzag']) [part='line'] {
        background-image:
          linear-gradient(135deg, var(--war-divider-line) 25%, transparent 25%),
          linear-gradient(225deg, var(--war-divider-line) 25%, transparent 25%);
      }
      :host([draw-in]) [part='line'] {
        clip-path: inset(0 100% 0 0);
        transition: clip-path
          var(--war-divider-duration, var(--war-duration-slow)) ease-out;
      }
      :host([draw-in][orientation='vertical']) [part='line'] {
        clip-path: inset(0 0 100% 0);
      }
      :host([draw-in][data-drawn]) [part='line'] {
        clip-path: inset(0);
      }
      :host([data-labelled]) {
        display: flex;
        align-items: center;
        gap: var(--war-divider-label-gap, var(--war-space-sm));
      }
      :host([data-labelled][orientation='vertical']) {
        flex-direction: column;
        display: inline-flex;
      }
      :host([data-labelled]) [part='line'] {
        flex: 1 1 0;
        min-inline-size: 0;
      }
      :host([data-labelled][orientation='vertical']) [part='line'] {
        min-block-size: 0;
        inline-size: 0;
      }
      :host([data-labelled][label-position='start'])
        [part='line']:first-of-type {
        flex: 0 0 var(--war-divider-label-offset, 0);
      }
      :host([data-labelled][label-position='end']) [part='line']:last-of-type {
        flex: 0 0 var(--war-divider-label-offset, 0);
      }
      [part='label'] {
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs);
        min-inline-size: 0;
        max-inline-size: 100%;
        color: var(--war-divider-label-color, var(--war-color-on-surface));
        font-size: var(--war-divider-label-font-size, var(--war-font-size-sm));
        font-weight: var(
          --war-divider-label-font-weight,
          var(--war-font-weight-normal)
        );
        font-variant-numeric: tabular-nums;
        border-radius: var(--war-divider-label-radius, var(--war-radius-sm, 0));
        margin: 0;
      }
      :host([size='sm']) [part='label'] {
        --war-divider-label-font-size: var(--war-font-size-xs);
      }
      :host([size='lg']) [part='label'] {
        --war-divider-label-font-size: var(--war-font-size-md);
      }
      :host([data-empty-neighbour]) {
        display: none;
      }
      :host([surface='strong']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-border));
      }
      :host([pattern='unread']) {
        --war-divider-line: var(--war-divider-color, var(--war-color-danger));
        --war-divider-label-color: var(--war-color-danger);
      }
      :host([loading]) [part='line'] {
        opacity: 0.4;
        animation: war-divider-pulse 1.2s ease-in-out infinite;
      }
      @keyframes war-divider-pulse {
        50% {
          opacity: 0.15;
        }
      }
      [part='item'] {
        display: flex;
        align-items: center;
        gap: var(--war-space-sm);
      }
      [part='item'] + [part='item'] {
        margin-block-start: var(--war-space-sm);
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])[loading]) [part='line'] {
          animation: none;
        }
      }
      :host([motion='reduce'][loading]) [part='line'] {
        animation: none;
      }
      @media print {
        :host([print-mode='hide']) {
          display: none;
        }
        :host([print-mode='black']) {
          --war-divider-line: CanvasText;
        }
      }
      @media (forced-colors: active) {
        [part='label'] {
          color: CanvasText;
        }
      }
      [part='label'] .text {
        unicode-bidi: isolate;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        display: block;
      }
      :host([bidi='none']) [part='label'] .text {
        unicode-bidi: normal;
      }
      :host([bidi='plaintext']) [part='label'] .text {
        unicode-bidi: plaintext;
      }
      :host([max-lines]) [part='label'] .text {
        display: -webkit-box;
        -webkit-line-clamp: var(--war-divider-max-lines, 2);
        -webkit-box-orient: vertical;
        white-space: normal;
      }
      :host([label-background]) [part='label'] {
        background: var(
          --war-divider-label-background,
          var(--war-color-surface)
        );
        padding-inline: var(--war-divider-label-padding, var(--war-space-sm));
      }
      :host([label-orientation='rotated'][orientation='vertical'])
        [part='label'] {
        writing-mode: vertical-rl;
      }
      button.toggle,
      button.action {
        font: inherit;
        color: inherit;
        background: none;
        border: 0;
        padding: 0;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: var(--war-space-xs);
      }
      .chevron {
        transition: transform var(--war-duration-fast);
      }
      :host(:not([expanded])) .chevron {
        transform: rotate(-90deg);
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([motion='full'])) .chevron {
          transition: none;
        }
        :host(:not([motion='full'])[draw-in]) [part='line'] {
          clip-path: none;
          transition: none;
        }
      }
      :host([self-align='start']) {
        align-self: start;
        justify-self: start;
      }
      :host([self-align='center']) {
        align-self: center;
        justify-self: center;
      }
      :host([self-align='end']) {
        align-self: end;
        justify-self: end;
      }
      :host([self-align='stretch']) {
        align-self: stretch;
        justify-self: stretch;
      }
      :host([variant='text']:not([orientation='vertical'])) [part='line'] {
        border: 0;
        block-size: auto;
        text-align: center;
        line-height: 1;
        color: var(--war-divider-line);
        letter-spacing: var(--war-divider-text-spacing, 0.5em);
      }
      :host([variant='text']:not([orientation='vertical']))
        [part='line']::before {
        content: var(--war-divider-text, '•••');
      }
      :host([resizable]) {
        position: relative;
        touch-action: none;
        cursor: row-resize;
      }
      :host([resizable][orientation='vertical']) {
        cursor: col-resize;
      }
      :host([resizable])::after {
        content: '';
        position: absolute;
        inset-inline: 0;
        inset-block: calc(var(--war-space-md) * -1);
      }
      :host([resizable][orientation='vertical'])::after {
        inset-block: 0;
        inset-inline: calc(var(--war-space-md) * -1);
      }
      :host([for='list']:last-child),
      :host([for='menu']:first-child),
      :host([for='menu']:last-child),
      :host([for='toolbar']:first-child),
      :host([for='toolbar']:last-child),
      :host([data-redundant]),
      :host([data-hidden]) {
        display: none !important;
      }
      :host([motion='reduce']) .chevron {
        transition: none;
      }
      :host([motion='reduce'][draw-in]) [part='line'] {
        clip-path: none;
        transition: none;
      }
      button.toggle,
      button.action {
        min-block-size: var(--war-divider-target-min, 1.5rem);
        min-inline-size: var(--war-divider-target-min, 1.5rem);
      }
      :host([touch-targets]) button.toggle,
      :host([touch-targets]) button.action {
        --war-divider-target-min: 2.75rem;
      }
      :host([touch-targets]) {
        --war-divider-label-gap: var(--war-space-md);
      }
      :host([touch-targets]) [part='label'] .text {
        white-space: normal;
        overflow-wrap: anywhere;
      }
      @media (pointer: coarse) {
        button.toggle,
        button.action {
          --war-divider-target-min: 2.75rem;
        }
      }
      [part='label'] {
        position: relative;
        overflow-wrap: anywhere;
      }
      [part='tooltip'] {
        position: absolute;
        inset-block-start: 100%;
        inset-inline-start: 0;
        z-index: 1;
        max-inline-size: min(20rem, 90vw);
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0);
        background: var(--war-color-surface);
        color: var(--war-color-on-surface);
        font-size: var(--war-font-size-sm);
        white-space: normal;
        overflow-wrap: anywhere;
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='description'] {
        font-size: var(--war-font-size-xs);
        flex: 0 0 100%;
      }
      [part='description'].sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host([data-labelled][text-alternative='visible']) {
        flex-wrap: wrap;
      }
      @media (forced-colors: active) {
        [part='line'] {
          border-color: CanvasText;
        }
        :host([variant='text']) [part='line'] {
          color: CanvasText;
        }
        :host([tone='danger'][line-style='solid']) [part='line'] {
          border-block-start-style: double;
          border-inline-start-style: double;
        }
        :host([tone='warning'][line-style='solid']) [part='line'] {
          border-block-start-style: dashed;
          border-inline-start-style: dashed;
        }
        :host([tone='info'][line-style='solid']) [part='line'] {
          border-block-start-style: dotted;
          border-inline-start-style: dotted;
        }
        :host([pattern='unread']) [part='text'] {
          text-decoration: underline;
        }
        [part='tooltip'] {
          border-color: CanvasText;
          background: Canvas;
          color: CanvasText;
        }
        .chevron {
          color: CanvasText;
        }
        button:focus-visible {
          outline-color: Highlight;
        }
      }
      @media print {
        :host([draw-in]) [part='line'] {
          clip-path: none;
        }
        :host([for='section']) {
          break-inside: avoid;
          break-after: avoid;
        }
        :host([resizable])::after {
          display: none;
        }
      }
    `,
  ];

  declare orientation: string;
  declare locale: string | undefined;
  declare numberingSystem: string | undefined;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare calendar: string | undefined;
  declare timeZone: string | undefined;
  declare currency: string | undefined;
  declare unit: string | undefined;
  declare unitSystem: 'metric' | 'imperial' | undefined;
  declare writingMode: string | undefined;
  declare pseudoLocale: 'off' | 'expand' | 'mirror' | 'full' | undefined;
  declare bidi: 'isolate' | 'plaintext' | 'none' | undefined;
  declare lineStyle: string;
  declare thickness: string | undefined;
  declare length: string | undefined;
  declare align: string;
  declare tone: string | undefined;
  declare opacity: string | undefined;
  declare gradient: string;
  declare inset: string;
  declare spacing: string;
  declare cap: string;
  declare pattern: string;
  declare hairline: boolean;
  declare drawIn: boolean;
  declare label: string | undefined;
  declare labelPosition: string;
  declare labelOffset: string | undefined;
  declare decorative: boolean;
  declare printMode: string | undefined;
  declare surface: string | undefined;
  declare hideWhenEmpty: boolean;
  declare loading: boolean;
  declare items:
    | readonly (string | { label?: string; tone?: string; hidden?: boolean })[]
    | undefined;
  declare theme: string | undefined;
  private siblingObserver: MutationObserver | undefined;
  declare density: string | undefined;
  declare size: string | undefined;
  declare labelBackground: boolean;
  private internals: ElementInternals | undefined;
  declare labelOrientation: string;
  declare heading: string | undefined;
  declare action: string | undefined;
  declare count: string | undefined;
  declare date: string | undefined;
  declare collapsible: boolean;
  declare expanded: boolean;
  declare maxLines: string | undefined;
  declare hasSlotted: boolean;
  declare tooltip: string;
  declare drawn: boolean;
  private readonly live = new LiveRegionController(this, { debounce: 0 });
  declare announceLevel: string;
  declare textAlternative: string;
  declare motion: string;
  declare showOnFocus: boolean;
  declare touchTargets: boolean;
  /** Summary produced by the last `describeChanges()` call. */
  declare changeSummary: string;
  declare tooltipOpen: boolean;
  private queue: string[] = [];
  private queueTimer: number | undefined;
  /** Frame budget in milliseconds for one update; see `perf`. */
  declare renderBudget: number;
  /** Adds stable `data-testid` hooks and records an event log. Off by default so production carries no hooks. */
  declare testHooks: boolean;
  /** Pins the language so output is identical in every environment. */
  declare fixedLocale: string;
  /** `observe` adapts to the container size; `off` never observes. */
  declare resizeMode: string;
  /** Container width in pixels below which the divider switches to its compact layout. 0 disables it. */
  declare minSize: number;
  /** Shows the invalid-data state. */
  declare invalid: boolean;
  /** Text shown when `items` is an empty list. */
  declare emptyContent: string;
  /** Creates the item list only once the element is visible. */
  declare lazyParts: boolean;
  /** Loads rarely used features on first use (true) or on connection (false). */
  declare lazy: boolean;
  /** Collects local timings and warnings for `diagnostics()`. Nothing leaves the page. */
  declare diagnose: boolean;
  /** Largest number of items drawn; 0 means no limit. */
  declare maxPoints: number;
  /** How a long list is reduced: `window`, `sample` or `aggregate`. */
  declare sampling: string;
  /** First item of the window when `sampling` is `window`. */
  declare windowStart: number;
  /** Animates updates. When false the divider is static whatever the motion preference. */
  declare animateUpdates: boolean;
  /** Replaceable timer source for repeatable tests. */
  declare clock: {
    now(): number;
    setTimeout(callback: () => void, delay?: number): number;
    clearTimeout(handle: number | undefined): void;
  };
  /** Produces the items. A failure shows an error state and keeps the last good items. */
  declare itemsProvider:
    | (() =>
        | readonly (
            string | { label?: string; tone?: string; hidden?: boolean }
          )[]
        | Promise<
            readonly (
              string | { label?: string; tone?: string; hidden?: boolean }
            )[]
          >)
    | undefined;
  /** Custom label renderer. A throw is contained and the last good items stay. */
  declare labelFormatter:
    ((label: string, index: number) => string) | undefined;
  declare private partsReady: boolean;
  declare private providing: boolean;
  declare private failure: unknown;
  /** True while `updateItems()` calls are queued instead of applied. */
  declare paused: boolean;
  private queuedItems: readonly (string | WarDividerItem)[] | undefined;
  private readonly meter = new FrameMeter();
  private diagRenders = 0;
  private diagWarnings: string[] = [];
  private readonly log: { name: string; detail: unknown; at: number }[] = [];
  private logCount = 0;
  private attempt = 0;
  private providedLoaded = false;
  private pendingFailure: { error: unknown } | undefined;
  private lastGood: WarDividerItem[] = [];
  private readonly exporter = new LazyFeature(
    () => import('./export-state.js'),
    (state) => {
      this.featureState = state;
      this.setAttribute('feature-state', state);
      this.emit('divider-feature-state', { feature: 'export', state });
    },
  );
  /** State of the lazily loaded export feature. */
  featureState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
  private initialised = false;
  private announceBase: Record<string, string> = {};
  private describeBase: Record<string, string> = {};
  private authorLabel: string | null = null;
  private lastWritten: string | null = null;
  private nameStripped = false;
  private resolvedName = '';
  private warnedName = false;
  private hadFocus = false;
  private lastLoading = false;
  declare pixelRatio: number;
  private observer: IntersectionObserver | undefined;
  declare for: string | undefined;
  declare hideBelow: string | undefined;
  declare responsive: string | undefined;
  declare resizable: boolean;
  declare value: number | undefined;
  declare min: number | undefined;
  declare max: number | undefined;
  declare step: number | undefined;
  declare variant: string;
  declare selfAlign: string | undefined;
  private readonly catalog = new Messages();
  private readonly i18n = new LocalizeController(this, this.catalog);
  private lastLocale: string | undefined;
  private langOwned = false;
  private autoRole = false;
  private autoTabindex = false;
  private baseOrientation: string | undefined;
  private queries = new Map<number, MediaQueryList>();
  private queryKey = '';
  private drag:
    | { pointer: number; start: number; origin: number; size: number }
    | undefined;

  constructor() {
    super();
    this.renderBudget = 16;
    this.testHooks = false;
    this.fixedLocale = '';
    this.resizeMode = 'observe';
    this.minSize = 0;
    this.invalid = false;
    this.emptyContent = '';
    this.lazyParts = false;
    this.lazy = true;
    this.diagnose = false;
    this.maxPoints = 0;
    this.sampling = 'window';
    this.windowStart = 0;
    this.animateUpdates = true;
    this.clock = systemClock;
    this.itemsProvider = undefined;
    this.labelFormatter = undefined;
    this.partsReady = false;
    this.providing = false;
    this.failure = undefined;
    this.paused = false;
    this.resizable = false;
    this.variant = 'line';
    this.addEventListener('keydown', this.onResizeKey);
    this.addEventListener('pointerdown', this.onPointerDown);
    this.addEventListener('pointermove', this.onPointerMove);
    this.addEventListener('pointerup', this.onPointerEnd);
    this.addEventListener('pointercancel', this.onPointerEnd);
    this.orientation = 'horizontal';
    this.lineStyle = 'solid';
    this.align = 'center';
    this.gradient = 'none';
    this.inset = 'none';
    this.spacing = 'none';
    this.cap = 'butt';
    this.pattern = 'none';
    this.hairline = false;
    this.drawIn = false;
    this.labelPosition = 'center';
    this.labelBackground = false;
    this.labelOrientation = 'upright';
    this.collapsible = false;
    this.expanded = true;
    this.decorative = false;
    this.hideWhenEmpty = false;
    this.loading = false;
    this.hasSlotted = false;
    this.tooltip = '';
    this.drawn = false;
    this.pixelRatio = 1;
    this.announceLevel = 'minimal';
    this.textAlternative = 'none';
    this.motion = 'auto';
    this.showOnFocus = true;
    this.touchTargets = false;
    this.changeSummary = '';
    this.tooltipOpen = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.autoRole = !this.hasAttribute('role');
    if (this.autoRole) this.setAttribute('role', 'separator');
    this.autoTabindex = !this.hasAttribute('tabindex');
    this.disposables.add(() => {
      this.attempt += 1;
      this.clock.clearTimeout(this.queueTimer);
      this.queueTimer = undefined;
      this.queue = [];
      this.hideTooltip();
    });
    try {
      this.internals ??= this.attachInternals();
    } catch {
      this.internals = undefined;
    }
    this.pixelRatio = this.ownerDocument.defaultView?.devicePixelRatio || 1;
    this.disposables.add(() => this.stopObserving());
    this.disposables.add(() => this.closeQueries());
    this.queryKey = '';
    this.requestUpdate();
    this.disposables.add(() => this.siblingObserver?.disconnect());
    this.observeContainer();
    if (this.lazyParts && !this.partsReady)
      this.disposables.add(
        observeVisible(this, () => {
          this.partsReady = true;
        }),
      );
    if (!this.lazy) void this.exporter.load();
  }

  /** Timing of recent updates against the frame budget. */
  get perf(): WarDividerFrameReport {
    this.meter.budget = FrameMeter.validBudget(this.renderBudget);
    return this.meter.report();
  }

  protected override performUpdate(): void {
    const started = this.clock.now();
    super.performUpdate();
    const took = this.clock.now() - started;
    this.meter.budget = FrameMeter.validBudget(this.renderBudget);
    this.meter.record(took);
    if (this.diagnose) {
      this.diagRenders += 1;
      if (took > this.meter.budget && this.diagWarnings.length < 20)
        this.diagWarnings.push(
          `update took ${took.toFixed(1)} ms, over the ${this.meter.budget} ms budget`,
        );
    }
  }

  /** Local timings and warnings. Disabled unless `diagnose` is set; nothing is ever sent anywhere. */
  diagnostics(): WarDividerDiagnostics {
    return {
      enabled: this.diagnose === true,
      renders: this.diagnose ? this.diagRenders : 0,
      updateMs: this.meter.report(),
      warnings: this.diagnose ? [...this.diagWarnings] : [],
      events: this.diagnose ? this.logCount : 0,
    };
  }

  /** Complete snapshot of the public state, for tests and diagnostics. */
  getState(): Readonly<Record<string, unknown>> {
    const limit = this.limitInfo;
    return {
      label: this.label ?? '',
      orientation: this.resolvedOrientation,
      expanded: this.expanded,
      loading: this.loading === true,
      invalid: this.invalid === true,
      dataState: this.dataState.state,
      items: this.visibleItems.length,
      total: limit.total,
      hidden: limit.hidden,
      paused: this.paused,
      locale: this.effectiveLocale,
      compact: this.hasAttribute('data-compact'),
      error: this.error?.message,
      featureState: this.featureState,
      partsReady: this.lazyParts !== true || this.partsReady,
    };
  }

  /** Recent events, newest last. Recorded only while `testHooks` is on. */
  get eventLog(): readonly { name: string; detail: unknown; at: number }[] {
    return this.testHooks ? [...this.log] : [];
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    this.logCount += 1;
    if (this.testHooks) {
      this.log.push({ name: `war-${name}`, detail, at: this.logCount });
      if (this.log.length > 50) this.log.shift();
    }
    return super.emit(name, detail, options);
  }

  /** Release everything now and remove the element. Focus moves to the parent. Safe to call twice. */
  destroy(): void {
    const hadFocus =
      this.matches(':focus-within') ||
      (this.shadowRoot?.activeElement ?? null) !== null;
    const parent = this.parentElement;
    const cleanups = [...this.disposables];
    this.disposables.clear();
    for (const dispose of cleanups) {
      try {
        dispose();
      } catch {
        // Keep releasing the rest.
      }
    }
    this.remove();
    if (hadFocus && parent) {
      if (!parent.hasAttribute('tabindex'))
        parent.setAttribute('tabindex', '-1');
      parent.focus();
    }
  }

  /** Last error from the items provider or the label formatter. */
  get error(): Error | undefined {
    const failure = this.failure;
    if (failure === undefined) return undefined;
    return failure instanceof Error
      ? failure
      : new Error(typeof failure === 'string' ? failure : 'Unknown error');
  }

  /** `error` while the last attempt failed, otherwise `none`. */
  get errorState(): 'none' | 'error' {
    return this.failure === undefined ? 'none' : 'error';
  }

  /** Try again after a failure. Resolves true when the provider and formatter now work. */
  async retry(): Promise<boolean> {
    this.failure = undefined;
    this.pendingFailure = undefined;
    this.providedLoaded = false;
    if (this.itemsProvider) {
      const ok = await this.loadProvided();
      await this.updateComplete;
      return ok && this.failure === undefined;
    }
    this.requestUpdate();
    await this.updateComplete;
    return this.failure === undefined;
  }

  private async loadProvided(): Promise<boolean> {
    const provider = this.itemsProvider;
    if (!provider || !this.isConnected) return false;
    const attempt = (this.attempt += 1);
    this.providing = true;
    try {
      const value = await provider();
      if (attempt !== this.attempt) return false;
      if (!Array.isArray(value))
        throw new TypeError('The items provider returned an unsupported value');
      this.items = value;
      this.failure = undefined;
      this.providedLoaded = true;
      return true;
    } catch (error) {
      if (attempt !== this.attempt) return false;
      this.fail(error);
      return false;
    } finally {
      if (attempt === this.attempt) this.providing = false;
    }
  }

  private fail(error: unknown): void {
    this.failure = error;
    this.emit('divider-error', {
      error,
      message: error instanceof Error ? error.message : 'Unknown error',
    });
    this.announce(this.formatMessage('dividerError'));
  }

  /** Replace the items, or queue them while paused. Only the changed parts render. */
  updateItems(items: readonly (string | WarDividerItem)[]): void {
    if (this.paused) {
      this.queuedItems = items;
      return;
    }
    this.items = items;
  }

  /** Stop applying `updateItems()`. The latest items are kept and applied on `resume()`. */
  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
    const queued = this.queuedItems;
    this.queuedItems = undefined;
    if (queued) this.items = queued;
  }

  /** Export the state as text. The feature loads on first use and falls back to plain JSON if loading fails. */
  async exportState(format: 'json' | 'csv' = 'json'): Promise<string> {
    const feature = await this.exporter.load();
    const state = this.getState();
    if (feature) return feature.exportState(state, format);
    return JSON.stringify(state, null, 2);
  }

  private observeContainer(): void {
    if (this.resizeMode === 'off') return;
    this.disposables.add(
      observeResize(this, ({ width, height }) => {
        // A hidden container has no size and needs no work.
        if (!width && !height) return;
        const min = Number.isFinite(this.minSize) ? this.minSize : 0;
        const compact = min > 0 && width < min;
        if (compact !== this.hasAttribute('data-compact'))
          this.toggleAttribute('data-compact', compact);
        this.emit('divider-size', { width, height, compact });
      }),
    );
  }

  /** Data state of `items`: loading, empty, invalid, partial or ready. */
  get dataState() {
    if (this.items === undefined && !this.invalid && !this.loading)
      return { state: 'ready' as const, valid: 0, invalid: 0, next: '' };
    return classifyItems(this.items, {
      loading: this.loading === true && this.items !== undefined,
      invalid: this.invalid === true,
    });
  }

  /** What `max-points` and `sampling` leave out of the drawn list. */
  get limitInfo() {
    return limitItems(this.cleanItems, {
      maxPoints: this.maxPoints > 0 ? this.maxPoints : 100_000,
      method: SAMPLING_METHODS[this.sampling] ?? 'windowing',
      start: this.windowStart,
    });
  }

  /** Resolved layout context, or undefined when `for` is unset or invalid. */
  get resolvedContext(): WarDividerContext | undefined {
    return enumOr(this.for, CONTEXTS, undefined);
  }

  /** Resolved breakpoint of `hide-below`, or undefined when invalid. */
  get resolvedHideBelow(): WarDividerBreakpoint | undefined {
    return isBreakpoint(this.hideBelow) ? this.hideBelow : undefined;
  }

  /** Resolved `self-align`, or undefined when invalid. */
  get resolvedSelfAlign(): WarDividerSelfAlign | undefined {
    return enumOr(this.selfAlign, SELF_ALIGNS, undefined);
  }

  /** Resolved variant; invalid values fall back to `line`. */
  get resolvedVariant(): WarDividerVariant {
    return enumOr(this.variant, VARIANTS, 'line');
  }

  /** Whether the divider is currently hidden by `hide-below`. */
  get hiddenByBreakpoint(): boolean {
    const bp = this.resolvedHideBelow;
    return bp !== undefined && !this.matchesMin(BREAKPOINTS[bp]);
  }

  /** Resizable limits after validation. */
  get limits() {
    return resizeLimits(this.min, this.max, this.step);
  }

  /** Resizable value, clamped into the limits; defaults to the middle. */
  get resolvedValue(): number {
    const { min, max } = this.limits;
    const fallback = (min + max) / 2;
    return clamp(this.value, min, max, fallback);
  }

  private matchesMin(min: number): boolean {
    return this.queries.get(min)?.matches ?? true;
  }

  private rules(): ResponsiveRule[] {
    return parseResponsive(this.responsive);
  }

  private closeQueries(): void {
    for (const query of this.queries.values())
      query.removeEventListener?.('change', this.onViewport);
    this.queries.clear();
  }

  private onViewport = (): void => {
    this.requestUpdate();
  };

  /** One media query per distinct minimum width, shared by hide-below and responsive. */
  private syncQueries(): void {
    const mins = new Set<number>();
    const bp = this.resolvedHideBelow;
    if (bp) mins.add(BREAKPOINTS[bp]);
    for (const rule of this.rules()) if (rule.min > 0) mins.add(rule.min);
    const key = [...mins].sort((a, b) => a - b).join(',');
    if (key === this.queryKey) return;
    this.queryKey = key;
    this.closeQueries();
    const win = this.ownerDocument.defaultView;
    for (const min of mins) {
      const query = win?.matchMedia?.(`(min-width: ${min}px)`);
      if (!query) continue;
      query.addEventListener?.('change', this.onViewport);
      this.queries.set(min, query);
    }
  }

  private applyOrientation(changed: PropertyValues<this>): void {
    const preset = this.resolvedContext
      ? CONTEXT_PRESETS[this.resolvedContext]
      : undefined;
    const rules = this.rules();
    const responsive = resolveResponsive(rules, (min) => this.matchesMin(min));
    if (responsive) {
      this.baseOrientation ??= this.orientation;
      this.orientation = responsive;
    } else if (this.baseOrientation !== undefined) {
      this.orientation = this.baseOrientation;
      this.baseOrientation = undefined;
    } else if (changed.has('for') && preset?.orientation) {
      this.orientation = preset.orientation;
    } else if (
      changed.has('for') &&
      changed.get('for') === 'toolbar' &&
      this.orientation === 'vertical'
    ) {
      this.orientation = 'horizontal';
    }
  }

  /** True when the layout context makes the divider purely decorative (`for="table"`). */
  private get contextDecorative(): boolean {
    const preset = this.resolvedContext
      ? CONTEXT_PRESETS[this.resolvedContext]
      : undefined;
    return !this.resizable && preset?.role === 'none';
  }

  private applyRole(): void {
    const decorative = this.contextDecorative;
    if (this.autoRole)
      this.setAttribute('role', decorative ? 'none' : 'separator');
    if (decorative) this.removeAttribute('aria-orientation');
    else this.setAttribute('aria-orientation', this.resolvedOrientation);
    if (this.resizable) {
      const { min, max } = this.limits;
      this.setAttribute('aria-valuenow', String(this.resolvedValue));
      this.setAttribute('aria-valuemin', String(min));
      this.setAttribute('aria-valuemax', String(max));
      if (this.autoTabindex) this.setAttribute('tabindex', '0');
    } else {
      for (const name of ['aria-valuenow', 'aria-valuemin', 'aria-valuemax'])
        this.removeAttribute(name);
      if (this.autoTabindex) this.removeAttribute('tabindex');
    }
  }

  private setValue(value: number): void {
    if (value === this.resolvedValue) return;
    this.value = value;
    this.setAttribute('aria-valuenow', String(value));
    this.emit('resize', { value });
  }

  private onResizeKey = (event: KeyboardEvent): void => {
    if (!this.resizable || event.target !== this) return;
    const next = keyboardValue(
      event.key,
      this.resolvedValue,
      this.limits,
      this.resolvedOrientation === 'vertical',
      this.resolvedDirection === 'rtl',
    );
    if (next === undefined) return;
    event.preventDefault();
    this.setValue(next);
  };

  private onPointerDown = (event: PointerEvent): void => {
    if (!this.resizable || (event.button ?? 0) !== 0) return;
    const vertical = this.resolvedOrientation === 'vertical';
    const rect = this.parentElement?.getBoundingClientRect();
    const size = (vertical ? rect?.width : rect?.height) ?? 0;
    if (!(size > 0)) return;
    event.preventDefault();
    this.setPointerCapture?.(event.pointerId);
    this.drag = {
      pointer: event.pointerId,
      start: vertical ? event.clientX : event.clientY,
      origin: this.resolvedValue,
      size,
    };
    this.emit('resize-start', { value: this.resolvedValue });
  };

  private onPointerMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointer) return;
    const vertical = this.resolvedOrientation === 'vertical';
    const { min, max } = this.limits;
    let delta = (vertical ? event.clientX : event.clientY) - drag.start;
    if (vertical && this.resolvedDirection === 'rtl') delta = -delta;
    this.setValue(
      clamp(drag.origin + (delta / drag.size) * (max - min), min, max),
    );
  };

  private onPointerEnd = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.pointer) return;
    this.drag = undefined;
    this.releasePointerCapture?.(event.pointerId);
    this.emit('resize-end', { value: this.resolvedValue });
  };

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const dispose of this.disposables) dispose();
    this.disposables.clear();
  }

  /** Orientation after validation. */
  get resolvedOrientation(): WarDividerOrientation {
    return enumOr(this.orientation, ORIENTATIONS, 'horizontal');
  }

  /** Effective canonical BCP 47 locale for this divider. */
  get effectiveLocale(): string {
    try {
      return (
        Intl.getCanonicalLocales(
          this.locale?.trim() || this.lang || this.i18n.locale,
        )[0] ?? this.i18n.locale
      );
    } catch {
      return this.i18n.locale;
    }
  }

  /** Writing direction after `dir`, label auto-detection, locale, and inheritance. */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const dir = this.getAttribute('dir')?.trim().toLowerCase();
    if (dir === 'ltr' || dir === 'rtl') return dir;
    if (this.pseudoLocale === 'mirror' || this.pseudoLocale === 'full')
      return 'rtl';
    if (dir === 'auto')
      return detectDirection(this.labelText) ?? this.direction;
    return resolveDirection(
      this.effectiveLocale,
      undefined,
      this.ownerDocument.documentElement.dir || this.direction,
    );
  }

  /** Registers locale messages. Invalid templates are returned by key. */
  setMessages(
    locale: string,
    messages: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const rejected = this.catalog.register(locale, messages);
    this.requestUpdate();
    return rejected;
  }

  /** Formats a built-in or custom plural/select message. */
  formatMessage(key: string, values?: MessageValues): string {
    return this.catalog.format(key, this.effectiveLocale, values);
  }

  /** Locale plural category. */
  pluralCategory(count: number): Intl.LDMLPluralRule {
    return new Intl.PluralRules(this.effectiveLocale).select(count);
  }

  /** Sorts labels using locale collation; empty values stay at the end. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] {
    let collator: Intl.Collator;
    try {
      collator = new Intl.Collator(this.effectiveLocale);
    } catch {
      collator = new Intl.Collator();
    }
    return labels
      .map((value, index) => ({ value: value ?? '', index }))
      .sort(
        (a, b) =>
          (!a.value ? 1 : !b.value ? -1 : collator.compare(a.value, b.value)) ||
          a.index - b.index,
      )
      .map(({ value }) => value);
  }

  /** Converts supported measurements for display without changing the source value. */
  private convertUnit(
    value: number,
    unit: string,
    system: string | undefined,
  ): { value: number; unit: string } {
    const conversions: Record<
      string,
      {
        target: string;
        system: 'metric' | 'imperial';
        convert: (n: number) => number;
      }
    > = {
      kilometer: {
        target: 'mile',
        system: 'metric',
        convert: (n) => n * 0.621371,
      },
      mile: {
        target: 'kilometer',
        system: 'imperial',
        convert: (n) => n * 1.609344,
      },
      meter: { target: 'foot', system: 'metric', convert: (n) => n * 3.28084 },
      foot: { target: 'meter', system: 'imperial', convert: (n) => n * 0.3048 },
      kilogram: {
        target: 'pound',
        system: 'metric',
        convert: (n) => n * 2.204623,
      },
      pound: {
        target: 'kilogram',
        system: 'imperial',
        convert: (n) => n * 0.453592,
      },
      celsius: {
        target: 'fahrenheit',
        system: 'metric',
        convert: (n) => (n * 9) / 5 + 32,
      },
      fahrenheit: {
        target: 'celsius',
        system: 'imperial',
        convert: (n) => ((n - 32) * 5) / 9,
      },
    };
    const conversion = conversions[unit];
    return conversion && system && conversion.system !== system
      ? { value: conversion.convert(value), unit: conversion.target }
      : { value, unit };
  }

  /** Locale-aware abbreviation using whole graphemes. */
  abbreviateLabel(value: string, max = 24): string {
    const Segmenter = (
      Intl as typeof Intl & {
        Segmenter?: new (
          locale?: string,
          options?: { granularity: 'grapheme' },
        ) => { segment(input: string): Iterable<{ segment: string }> };
      }
    ).Segmenter;
    const graphemes = (text: string) =>
      Segmenter
        ? [
            ...new Segmenter(this.effectiveLocale, {
              granularity: 'grapheme',
            }).segment(text),
          ].map((part) => part.segment)
        : Array.from(text);
    const chars = graphemes(value);
    if (max < 2 || chars.length <= max) return value;
    const words = value.trim().split(/\s+/).filter(Boolean);
    if (words.length > 1)
      return words
        .map((word) => graphemes(word)[0] ?? '')
        .join('')
        .toLocaleUpperCase(this.effectiveLocale);
    const keep = max - 1;
    const head = Math.ceil(keep / 2);
    return `${chars.slice(0, head).join('')}…${chars.slice(chars.length - (keep - head)).join('')}`;
  }

  /** Formats a displayed value while leaving the underlying count untouched. */
  formatValue(value: number): string {
    const locale = this.effectiveLocale;
    const options = {
      ...this.numberFormat,
      ...(this.numberingSystem
        ? { numberingSystem: this.numberingSystem }
        : {}),
    };
    try {
      if (this.currency)
        return new Intl.NumberFormat(locale, {
          ...options,
          style: 'currency',
          currency: this.currency,
        }).format(value);
      if (this.unit) {
        const converted = this.convertUnit(value, this.unit, this.unitSystem);
        return new Intl.NumberFormat(locale, {
          ...options,
          style: 'unit',
          unit: converted.unit,
          unitDisplay: 'short',
        }).format(converted.value);
      }
      return formatNumber(value, locale, options);
    } catch {
      return String(value);
    }
  }

  private get needsTallLineHeight(): boolean {
    try {
      const script = new Intl.Locale(this.effectiveLocale).maximize().script;
      return [
        'Arab',
        'Deva',
        'Beng',
        'Taml',
        'Telu',
        'Knda',
        'Mlym',
        'Thai',
        'Khmr',
        'Mymr',
        'Laoo',
        'Tibt',
        'Sinh',
        'Guru',
        'Gujr',
      ].includes(script ?? '');
    } catch {
      return false;
    }
  }

  private pseudoText(value: string): string {
    if (!value || !this.pseudoLocale || this.pseudoLocale === 'off')
      return value;
    if (this.pseudoLocale === 'mirror') return `⁧${value}⁩`;
    const accents: Record<string, string> = {
      a: 'à',
      e: 'é',
      i: 'î',
      o: 'ö',
      u: 'ü',
      c: 'ç',
      n: 'ñ',
      A: 'Å',
      E: 'É',
      I: 'Î',
      O: 'Ö',
      U: 'Ü',
    };
    const translated = value.replace(
      /[aeioucAEIOUC]/g,
      (char) => accents[char] ?? char,
    );
    return `!! [${translated}${'~'.repeat(Math.ceil(value.length * 0.4))}]`;
  }

  private get labelText(): string {
    if (this.date) {
      const date = new Date(this.date);
      if (!Number.isNaN(date.getTime())) {
        const locale = this.effectiveLocale;
        const days = Math.round(
          (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) -
            (() => {
              const now = new Date();
              return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
            })()) /
            86_400_000,
        );
        if (days >= -1 && days <= 1)
          return new Intl.RelativeTimeFormat(locale, {
            numeric: 'auto',
          }).format(days, 'day');
        try {
          return formatDate(date, locale, {
            dateStyle: 'medium',
            ...(this.calendar ? { calendar: this.calendar } : {}),
            ...(this.timeZone ? { timeZone: this.timeZone } : {}),
            ...(this.numberingSystem
              ? { numberingSystem: this.numberingSystem }
              : {}),
          });
        } catch {
          return date.toISOString().slice(0, 10);
        }
      }
    }
    const count =
      this.count === undefined || this.count === ''
        ? NaN
        : Number(normalizeDigits(this.count));
    const base = this.label ?? '';
    if (Number.isFinite(count)) {
      const n = this.formatValue(Math.max(0, count));
      return base ? `${n} ${base}` : n;
    }
    return base;
  }

  /** True when the divider shows any label content. */
  get labelled(): boolean {
    return (
      this.labelText !== '' ||
      this.hasSlotted ||
      Boolean(this.action) ||
      this.querySelector(':scope > [slot="icon"], :scope > [slot="action"]') !==
        null
    );
  }

  private syncScope(
    name: string,
    value: string | undefined,
    allowed: readonly string[],
  ): void {
    const valid = enumOr(value, allowed, undefined);
    if (valid) this.setAttribute(name, valid);
    else this.removeAttribute(name);
  }

  /** Items that are rendered: hidden items are dropped. */
  private get visibleItems(): WarDividerItem[] {
    if (this.lazyParts && !this.partsReady) return [];
    const limited = this.limitInfo;
    const shown = limited.items.map((entry, index): WarDividerItem => {
      if ('aggregate' in entry)
        return {
          label: this.formatMessage('dividerAggregate', {
            from: entry.from + 1,
            to: entry.to + 1,
          }),
        };
      if (!this.labelFormatter || !entry.label) return entry;
      try {
        return { ...entry, label: this.labelFormatter(entry.label, index) };
      } catch (error) {
        this.pendingFailure ??= { error };
        return this.lastGood[index] ?? entry;
      }
    });
    if (!this.pendingFailure) this.lastGood = shown;
    return shown;
  }

  /** Items that are well formed and not hidden; bad entries never throw. */
  private get cleanItems(): WarDividerItem[] {
    const list = Array.isArray(this.items) ? this.items : [];
    const result: WarDividerItem[] = [];
    for (const item of list) {
      if (typeof item === 'string') {
        result.push({ label: item });
      } else if (
        typeof item === 'object' &&
        item !== null &&
        ['undefined', 'string'].includes(
          typeof (item as WarDividerItem).label,
        ) &&
        !(item as WarDividerItem).hidden
      )
        result.push(item as WarDividerItem);
    }
    return result;
  }

  /** Verbosity after validation. */
  get resolvedAnnounceLevel(): WarDividerAnnounceLevel {
    return enumOr(this.announceLevel, ANNOUNCE_LEVELS, 'minimal');
  }

  /** Text alternative mode after validation. */
  get resolvedTextAlternative(): WarDividerTextAlternative {
    return enumOr(this.textAlternative, TEXT_ALTERNATIVES, 'none');
  }

  /** Motion after resolving `auto` against the system preference: `reduce` or `full`. */
  get resolvedMotion(): 'reduce' | 'full' {
    if (this.animateUpdates === false) return 'reduce';
    const motion = enumOr(this.motion, MOTIONS, 'auto');
    if (motion !== 'auto') return motion;
    const query = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    );
    return query?.matches ? 'reduce' : 'full';
  }

  /** Accessible name: `aria-labelledby`, then `aria-label`, then the label text. Empty when decorative. */
  get accessibleName(): string {
    return this.resolvedName;
  }

  /** Keys that apply to the controls currently rendered. */
  get keymap(): readonly WarDividerKeyBinding[] {
    return WAR_DIVIDER_KEYMAP.filter(
      (binding) =>
        binding.control === 'any' ||
        (binding.control === 'toggle' && this.collapsible && this.labelled) ||
        (binding.control === 'action' && Boolean(this.action)) ||
        (binding.control === 'tooltip' && this.tooltip !== ''),
    );
  }

  /** The key map as help text, one line per key. */
  get keymapHelp(): string {
    return this.keymap
      .map((binding) => `${binding.key}: ${binding.description}`)
      .join('\n');
  }

  /** Each pointer-only behaviour and the path that works without a pointer. */
  get keyboardAlternatives(): readonly WarDividerKeyboardAlternative[] {
    const list: WarDividerKeyboardAlternative[] = [];
    if (this.collapsible && this.labelled)
      list.push({
        pointer: 'Click the label to expand or collapse',
        alternative:
          'Focus the toggle button and press Enter or Space, or call toggle()',
        control: 'toggle',
      });
    if (this.action)
      list.push({
        pointer: 'Click the action button',
        alternative:
          'Focus the action button and press Enter or Space, or call triggerAction()',
        control: 'action',
      });
    if (this.tooltip)
      list.push({
        pointer: 'Hover the label to read the details',
        alternative:
          'Focus the control (show-on-focus) or read the description; Escape dismisses',
        control: 'tooltip',
      });
    return list;
  }

  /** Plain-text description of the line, label and spacing; always matches the visual state. */
  describe(): string {
    const items = this.visibleItems;
    const orientation = this.resolvedOrientation;
    const style = enumOr(this.lineStyle, LINE_STYLES, 'solid');
    const spacing = enumOr(this.spacing, SPACINGS, 'none');
    const text = this.labelText.trim();
    const parts = [
      `${orientation} ${style} divider`,
      items.length > 0
        ? `${items.length} item${items.length === 1 ? '' : 's'}`
        : text
          ? `label "${text}"`
          : 'no label',
      spacing === 'none' ? 'no spacing' : `${spacing} spacing`,
    ];
    if (this.collapsible && this.labelled)
      parts.push(this.expanded ? 'expanded' : 'collapsed');
    if (this.loading) parts.push('loading');
    let sentence = parts.join(', ');
    sentence = `${sentence[0]?.toUpperCase() ?? ''}${sentence.slice(1)}.`;
    return this.tooltip ? `${sentence} Details: ${this.tooltip}` : sentence;
  }

  private labelledByText(): string {
    const ids = (this.getAttribute('aria-labelledby') ?? '')
      .split(/\s+/)
      .filter(Boolean);
    const root = this.getRootNode() as Document | ShadowRoot;
    return ids
      .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
  }

  private resolveName(): string {
    if (this.decorative || this.contextDecorative) {
      this.nameStripped = true;
      this.lastWritten = null;
      return '';
    }
    const current = this.getAttribute('aria-label');
    if (current !== null && current !== this.lastWritten)
      this.authorLabel = current;
    else if (current === null && !this.nameStripped) this.authorLabel = null;
    this.nameStripped = false;
    return (
      this.labelledByText() ||
      this.authorLabel?.trim() ||
      this.labelText.trim() ||
      ''
    );
  }

  private syncSemantics(): void {
    const name = this.resolveName();
    const items = this.visibleItems.length > 0;
    const decorative = this.decorative || this.contextDecorative;
    this.resolvedName = name;
    const authorRole = this.autoRole ? null : this.getAttribute('role');
    syncDecorative(this, decorative, {
      role: items ? 'list' : 'separator',
      label: name,
    });
    if (authorRole) this.setAttribute('role', authorRole);
    if (!decorative) this.lastWritten = name || null;
    if (!decorative && !items)
      this.setAttribute('aria-orientation', this.resolvedOrientation);
    else this.removeAttribute('aria-orientation');
    if (decorative) this.removeAttribute('aria-description');
    else this.setAttribute('aria-description', this.describe());
    if (!decorative && name === '' && !this.hasSlotted) {
      if (!this.warnedName) {
        this.warnedName = true;
        devWarn(
          'war-divider',
          'no accessible name: set label, aria-label or aria-labelledby, or set decorative.',
        );
      }
    } else this.warnedName = false;
    if (this.loading) this.setAttribute('aria-busy', 'true');
    else this.removeAttribute('aria-busy');
  }

  private snapshot(): Record<string, string> {
    return {
      label: this.label ?? '',
      count: this.count ?? '',
      orientation: this.resolvedOrientation,
      'line style': enumOr(this.lineStyle, LINE_STYLES, 'solid'),
      spacing: enumOr(this.spacing, SPACINGS, 'none'),
      tone: this.tone ?? '',
      thickness: this.thickness ?? '',
      items: String(this.visibleItems.length),
      state: this.collapsible ? (this.expanded ? 'expanded' : 'collapsed') : '',
    };
  }

  private diff(
    before: Record<string, string>,
    after: Record<string, string>,
    skip: readonly string[] = [],
  ): string[] {
    const changes: string[] = [];
    for (const [key, value] of Object.entries(after)) {
      const old = before[key] ?? '';
      if (old === value || skip.includes(key)) continue;
      if (old === '') changes.push(`${key} set to "${value}"`);
      else if (value === '') changes.push(`${key} cleared`);
      else changes.push(`${key} changed from "${old}" to "${value}"`);
    }
    return changes;
  }

  private summarise(changes: string[]): string {
    if (changes.length === 0) return this.formatMessage('dividerNoChanges');
    const shown = changes.slice(0, MAX_CHANGES).join('; ');
    const more = changes.length - MAX_CHANGES;
    return `${shown}${more > 0 ? `; ${this.formatMessage('dividerMoreChanges', { count: more })}` : ''}.`;
  }

  /**
   * Announces a message through the polite live region. Messages sent in a
   * short burst are grouped into one. Does nothing when `announce-level` is `off`.
   */
  announce(message: string): void {
    if (this.resolvedAnnounceLevel === 'off' || message.trim() === '') return;
    if (this.queue[this.queue.length - 1] !== message) this.queue.push(message);
    this.clock.clearTimeout(this.queueTimer);
    this.queueTimer = this.clock.setTimeout(() => {
      this.queueTimer = undefined;
      const text = this.queue.join(' ');
      this.queue = [];
      this.live.announce(text);
    }, ANNOUNCE_DELAY);
  }

  /**
   * Describes in words what changed since the previous call (or since the first
   * render), announces it politely and stores it in `changeSummary`.
   */
  describeChanges(): string {
    const now = this.snapshot();
    const summary = this.summarise(this.diff(this.describeBase, now));
    this.describeBase = now;
    this.changeSummary = summary;
    this.announce(summary);
    return summary;
  }

  /** Moves focus to the first control; a plain separator has none and is left alone. */
  override focus(options?: FocusOptions): void {
    const target = this.shadowRoot?.querySelector<HTMLElement>(
      'button.toggle, button.action',
    );
    if (target) target.focus(options);
    else super.focus(options);
  }

  private restoreFocus(): void {
    const target = this.shadowRoot?.querySelector<HTMLElement>(
      'button.toggle, button.action',
    );
    if (target) {
      target.focus();
      return;
    }
    if (!this.hasAttribute('tabindex')) {
      this.setAttribute('tabindex', '-1');
      this.addEventListener('blur', () => this.removeAttribute('tabindex'), {
        once: true,
      });
    }
    super.focus();
  }

  /** Shows the tooltip details when there are any. */
  showTooltip(): void {
    if (!this.tooltip || this.tooltipOpen) return;
    this.tooltipOpen = true;
    this.ownerDocument.addEventListener('keydown', this.onDocumentKey);
  }

  /** Hides the tooltip details. */
  hideTooltip(): void {
    this.ownerDocument.removeEventListener('keydown', this.onDocumentKey);
    this.tooltipOpen = false;
  }

  private onDocumentKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.tooltipOpen) return;
    this.hideTooltip();
    this.emit('divider-key', { key: 'Escape', action: 'dismiss-tooltip' });
  };

  private onKeydown = (event: KeyboardEvent): void => {
    if (event.isComposing || event.defaultPrevented) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key === ' ' ? 'Space' : event.key;
    if (key !== 'Enter' && key !== 'Space') return;
    const target = event.target;
    const control =
      target instanceof HTMLElement && target.classList.contains('toggle')
        ? 'toggle'
        : target instanceof HTMLElement && target.classList.contains('action')
          ? 'action'
          : undefined;
    if (!control) return;
    // A held key must not repeat the action.
    if (event.repeat) {
      event.preventDefault();
      return;
    }
    this.emit('divider-key', { key, action: control });
  };

  private onPointerEnter = (): void => this.showTooltip();
  private onPointerLeave = (): void => this.hideTooltip();
  private onFocusIn = (): void => {
    if (this.showOnFocus) this.showTooltip();
  };
  private onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !this.shadowRoot?.contains(next))
      this.hideTooltip();
  };

  private neighbourEmpty(node: Element | null): boolean {
    return (
      !node ||
      ((node.textContent ?? '').trim() === '' && node.children.length === 0)
    );
  }

  private evaluateEmpty = (): void => {
    const hide =
      this.hideWhenEmpty &&
      (this.neighbourEmpty(this.previousElementSibling) ||
        this.neighbourEmpty(this.nextElementSibling));
    this.toggleAttribute('data-empty-neighbour', hide);
  };

  private syncEmptyRule(): void {
    this.siblingObserver?.disconnect();
    this.siblingObserver = undefined;
    const parent = this.parentElement;
    if (
      this.hideWhenEmpty &&
      parent &&
      typeof MutationObserver !== 'undefined'
    ) {
      this.siblingObserver = new MutationObserver(this.evaluateEmpty);
      this.siblingObserver.observe(parent, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
    this.evaluateEmpty();
  }

  /** Toggles the collapsible state, or sets it when `force` is given. Returns the new state. */
  toggle(force?: boolean): boolean {
    if (!this.collapsible) return this.expanded;
    const next = typeof force === 'boolean' ? force : !this.expanded;
    if (next === this.expanded) return next;
    this.expanded = next;
    this.emit('divider-toggle', { expanded: next });
    this.emit('divider-interaction', { type: 'toggle', expanded: next });
    const name = this.accessibleName || this.labelText;
    this.announce(
      this.formatMessage(next ? 'dividerExpanded' : 'dividerCollapsed', {
        name,
      }),
    );
    return next;
  }

  /** Activates the action as a click on the action button would. */
  triggerAction(): void {
    if (this.action) this.activate();
  }

  private syncState(): void {
    const states = [this.labelled ? 'labelled' : 'empty'];
    if (this.collapsible) states.push(this.expanded ? 'expanded' : 'collapsed');
    this.setAttribute('data-state', states.join(' '));
    const set = this.internals?.states;
    if (set) {
      try {
        for (const name of ['empty', 'labelled', 'expanded', 'collapsed'])
          if (states.includes(name)) set.add(name);
          else set.delete(name);
      } catch {
        /* :state() unsupported in this environment */
      }
    }
  }

  private onTooltip = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    this.tooltip = slot
      .assignedNodes()
      .map((node) => node.textContent ?? '')
      .join('')
      .trim();
  };

  private onSlot = (): void => {
    this.hasSlotted = [...this.childNodes].some(
      (node) =>
        (node instanceof Element &&
          node.slot !== 'icon' &&
          node.slot !== 'action') ||
        (node.nodeType === 3 && (node.textContent ?? '').trim() !== ''),
    );
  };

  private onToggle = (): void => {
    this.toggle();
  };

  private activate = (): void => {
    this.emit('divider-action', {});
    this.emit('divider-interaction', { type: 'action' });
    this.announce(
      this.formatMessage('dividerActionActivated', {
        action: this.action ?? this.formatMessage('dividerAction'),
      }),
    );
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (this.fixedLocale) {
      try {
        const pinned = Intl.getCanonicalLocales(this.fixedLocale)[0];
        if (pinned && this.locale !== pinned) this.locale = pinned;
      } catch {
        /* An invalid fixed locale is ignored. */
      }
    }
    if (changed.has('locale')) {
      const candidate = this.locale?.trim();
      if (candidate) {
        try {
          this.setAttribute(
            'lang',
            Intl.getCanonicalLocales(candidate)[0] ?? candidate,
          );
          this.langOwned = true;
        } catch {
          if (this.langOwned) this.removeAttribute('lang');
          this.langOwned = false;
        }
      } else if (this.langOwned) {
        this.removeAttribute('lang');
        this.langOwned = false;
      }
      this.i18n.refresh();
    }
    this.hadFocus = (this.shadowRoot?.activeElement ?? null) !== null;
    this.syncQueries();
    this.applyOrientation(changed);
    this.applyRole();
    this.toggleAttribute('data-hidden', this.hiddenByBreakpoint);
  }

  /** Hides a menu divider that directly follows another unlabelled menu divider (empty group). */
  private syncRedundant(): void {
    const previous = this.previousElementSibling;
    const redundant =
      this.resolvedContext === 'menu' &&
      !this.labelled &&
      previous instanceof WarDivider &&
      previous.resolvedContext === 'menu' &&
      !previous.labelled &&
      !previous.hasAttribute('data-hidden');
    this.toggleAttribute('data-redundant', redundant);
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.toggleAttribute('data-labelled', this.labelled);
    this.toggleAttribute('data-static', this.animateUpdates === false);
    this.toggleAttribute('data-error', this.failure !== undefined);
    if (this.pendingFailure) {
      const { error } = this.pendingFailure;
      this.pendingFailure = undefined;
      if (this.failure === undefined) this.fail(error);
    }
    if (
      this.itemsProvider &&
      !this.providedLoaded &&
      this.failure === undefined &&
      !this.providing
    )
      void this.loadProvided();
    const localeKey = `${this.effectiveLocale}|${this.resolvedDirection}`;
    if (this.lastLocale && this.lastLocale !== localeKey) {
      this.emit('localechange', {
        locale: this.effectiveLocale,
        direction: this.resolvedDirection,
      });
      let language = this.effectiveLocale;
      try {
        language =
          new Intl.DisplayNames(this.effectiveLocale, { type: 'language' }).of(
            this.effectiveLocale,
          ) ?? language;
      } catch {
        /* Keep the language tag. */
      }
      this.announce(this.formatMessage('dividerLocaleChanged', { language }));
    }
    this.lastLocale = localeKey;
    this.syncScope('data-war-theme', this.theme, THEMES);
    this.syncScope('data-war-density', this.density, DENSITIES);
    this.syncState();
    this.syncRedundant();
    this.syncSemantics();
    this.syncEmptyRule();
    if (this.hadFocus && (this.shadowRoot?.activeElement ?? null) === null)
      this.restoreFocus();
    this.hadFocus = false;
    const now = this.snapshot();
    if (!this.initialised) {
      this.initialised = true;
      this.announceBase = now;
      this.describeBase = now;
      this.lastLoading = this.loading;
    } else {
      if (changed.has('count') && this.count !== undefined)
        this.announce(this.labelText);
      if (this.loading !== this.lastLoading) {
        this.lastLoading = this.loading;
        this.announce(
          this.formatMessage(
            this.loading ? 'loading' : 'dividerLoadingFinished',
          ),
        );
      }
      if (this.resolvedAnnounceLevel === 'verbose') {
        const changes = this.diff(this.announceBase, now, ['state', 'count']);
        if (changes.length > 0) this.announce(this.summarise(changes));
      }
      this.announceBase = now;
    }
    if (changed.has('drawIn')) {
      this.stopObserving();
      this.toggleAttribute('data-drawn', false);
      if (!this.drawIn) return;
      const Observer = this.ownerDocument.defaultView?.IntersectionObserver;
      if (!Observer) {
        this.toggleAttribute('data-drawn', true);
        return;
      }
      this.observer = new Observer((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          this.toggleAttribute('data-drawn', true);
          this.stopObserving();
        }
      });
      this.observer.observe(this);
    }
  }

  private stopObserving(): void {
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private get lineStyles(): Record<string, string> {
    const vars: Record<string, string> = {};
    const style = enumOr(this.lineStyle, LINE_STYLES, 'solid');
    vars['--war-divider-style'] = style;
    const thickness = this.hairline
      ? `${1 / this.pixelRatio}px`
      : parseThickness(this.thickness);
    if (thickness) vars['--war-divider-size'] = thickness;
    const length = parseLength(this.length);
    if (length) vars['--war-divider-length'] = length;
    const opacity =
      this.opacity === undefined || this.opacity === ''
        ? NaN
        : Number(this.opacity);
    if (Number.isFinite(opacity))
      vars['--war-divider-opacity'] = String(clamp(opacity, 0, 1));
    return vars;
  }

  protected override render() {
    return html`${this.renderDivider()}${this.renderDescription()}`;
  }

  private renderDivider() {
    const spacing = enumOr(this.spacing, SPACINGS, 'none');
    const inset = enumOr(this.inset, INSETS, 'none');
    const contextSpacing = this.resolvedContext
      ? CONTEXT_PRESETS[this.resolvedContext].spacing
      : undefined;
    const gap =
      spacing !== 'none'
        ? `var(--war-space-${spacing})`
        : contextSpacing
          ? `var(--war-space-${contextSpacing})`
          : '0';
    const hostVars: Record<string, string> = { '--war-divider-gap': gap };
    if (inset !== 'none') {
      hostVars['--war-divider-inset-start'] = 'var(--war-space-xl)';
      if (inset === 'both')
        hostVars['--war-divider-inset-end'] = 'var(--war-space-xl)';
    }
    for (const [name, value] of Object.entries(hostVars))
      this.style.setProperty(name, value);
    if (inset === 'none') {
      this.style.removeProperty('--war-divider-inset-start');
      this.style.removeProperty('--war-divider-inset-end');
    } else if (inset === 'start') {
      this.style.removeProperty('--war-divider-inset-end');
    }
    const offset = enumOr(this.labelOffset, SPACINGS, undefined);
    if (offset && offset !== 'none')
      this.style.setProperty(
        '--war-divider-label-offset',
        `var(--war-space-${offset})`,
      );
    else this.style.removeProperty('--war-divider-label-offset');
    const lines = clamp(Number(this.maxLines), 1, 6, 0);
    if (this.maxLines && Number.isFinite(Number(this.maxLines)))
      this.style.setProperty('--war-divider-max-lines', String(lines));
    else this.style.removeProperty('--war-divider-max-lines');
    const line = html`<div
      part="line"
      data-testid=${this.testHooks ? 'divider-line' : nothing}
      style=${styleMap(this.lineStyles)}
    ></div>`;
    const items = this.visibleItems;
    const status = this.renderStatus();
    if (items.length > 0) {
      return html`${status}${items.map((entry, index) => {
        return html`<div
          part="item"
          role="listitem"
          aria-posinset=${index + 1}
          aria-setsize=${items.length}
          aria-label=${entry.label || `Divider ${index + 1}`}
          data-tone=${entry.tone ?? nothing}
        >
          ${line}${
            entry.label
              ? html`<span part="label" aria-hidden="true">${entry.label}</span
                  >${line}`
              : nothing
          }
        </div>`;
      })}`;
    }
    if (status !== nothing) return html`${line}${status}`;
    if (!this.labelled) return line;
    const text = this.labelText;
    const displayText = this.pseudoText(text);
    const level = enumOr(
      this.heading,
      ['1', '2', '3', '4', '5', '6'] as const,
      undefined,
    );
    const inner = html`<span part="icon"><slot name="icon"></slot></span
      ><slot name="tooltip" hidden @slotchange=${this.onTooltip}></slot
      ><span
        part="text"
        class="text"
        dir=${this.getAttribute('dir') === 'auto' ? 'auto' : this.resolvedDirection}
        style=${styleMap({ writingMode: this.writingMode || '', lineHeight: this.needsTallLineHeight ? '1.7' : '' })}
        title=${this.tooltip || text || nothing}
        aria-label=${this.pseudoLocale && this.pseudoLocale !== 'off' ? text : nothing}
        >${displayText}<slot @slotchange=${this.onSlot}></slot></span
      ><slot name="action"
        >${
          this.action
            ? html`<button
                part="action"
                class="action"
                type="button"
                aria-describedby=${this.tooltip ? 'tooltip' : nothing}
                @click=${this.activate}
              >
                ${this.action}
              </button>`
            : nothing
        }</slot
      >`;
    const content = this.collapsible
      ? html`<button
          part="toggle"
          data-testid=${this.testHooks ? 'divider-toggle' : nothing}
          class="toggle"
          type="button"
          aria-expanded=${String(this.expanded)}
          aria-describedby=${this.tooltip ? 'tooltip' : nothing}
          @click=${this.onToggle}
        >
          <span class="chevron" aria-hidden="true">▾</span>${inner}
        </button>`
      : inner;
    const tip = this.tooltip
      ? html`<span
          part="tooltip"
          id="tooltip"
          role="tooltip"
          ?hidden=${!this.tooltipOpen}
          >${this.tooltip}</span
        >`
      : nothing;
    const label = level
      ? html`<div
          part="label"
          data-testid=${this.testHooks ? 'divider-label' : nothing}
          role="heading"
          aria-level=${level}
          @keydown=${this.onKeydown}
          @mouseenter=${this.onPointerEnter}
          @mouseleave=${this.onPointerLeave}
          @focusin=${this.onFocusIn}
          @focusout=${this.onFocusOut}
        >
          ${content}${tip}
        </div>`
      : html`<div
          part="label"
          data-testid=${this.testHooks ? 'divider-label' : nothing}
          @keydown=${this.onKeydown}
          @mouseenter=${this.onPointerEnter}
          @mouseleave=${this.onPointerLeave}
          @focusin=${this.onFocusIn}
          @focusout=${this.onFocusOut}
        >
          ${content}${tip}
        </div>`;
    return html`${line}${label}${line}`;
  }

  /** Designed states: error, loading, empty, invalid, partial and summarised data. */
  private renderStatus() {
    const hooks = this.testHooks;
    if (this.failure !== undefined)
      return html`<div
        part="error"
        role="alert"
        data-testid=${hooks ? 'divider-error' : nothing}
      >
        <span>${this.formatMessage('dividerError')}</span>
        <button
          part="retry"
          type="button"
          data-testid=${hooks ? 'divider-retry' : nothing}
          @click=${() => void this.retry()}
        >
          ${this.formatMessage('dividerRetry')}
        </button>
      </div>`;
    const data = this.dataState;
    const limit = this.limitInfo;
    const parts: string[] = [];
    if (this.providing || data.state === 'loading')
      parts.push(this.formatMessage('dividerLoadingData'));
    else if (data.state === 'empty')
      parts.push(
        this.emptyContent || this.formatMessage('dividerEmpty'),
        this.formatMessage('dividerNextEmpty'),
      );
    else if (data.state === 'invalid')
      parts.push(
        this.formatMessage('dividerInvalid'),
        this.formatMessage('dividerNextInvalid'),
      );
    else if (data.state === 'partial')
      parts.push(this.formatMessage('dividerPartial', { count: data.invalid }));
    if (limit.hidden > 0 && !(this.lazyParts && !this.partsReady))
      parts.push(
        this.formatMessage('dividerSummary', {
          shown: limit.shown,
          total: limit.total,
          hidden: limit.hidden,
        }),
        limit.accuracy,
      );
    if (!parts.length) return nothing;
    return html`<div
      part="state"
      role="status"
      data-state-kind=${data.state}
      data-testid=${hooks ? 'divider-state' : nothing}
    >
      ${parts.join(' ')}
    </div>`;
  }

  private renderDescription() {
    const mode = this.resolvedTextAlternative;
    if (mode === 'none' || this.decorative) return nothing;
    return html`<span
      part="description"
      id="description"
      class=${mode === 'sr-only' ? 'sr-only' : 'visible'}
      >${this.describe()}</span
    >`;
  }
}

defineWarElement('divider', WarDivider);
