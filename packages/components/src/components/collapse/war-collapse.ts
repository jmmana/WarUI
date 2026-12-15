import { css, html, nothing, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { collapseGroupRequests } from './group-control.js';
import { defineWarElement } from '../../base/registration.js';
import {
  clamp,
  enumOr,
  WAR_APPEARANCES,
  WAR_SHAPES,
  WAR_SIZES,
  WAR_TONES,
  type WarAppearance,
  type WarShape,
  type WarSize,
  type WarTone,
} from '../../base/variants.js';
import { collapseStyles } from './collapse-styles.js';
import {
  FrameMeter,
  LazyFeature,
  observeResize,
  observeVisible,
  systemClock,
  type WarCollapseDiagnostics,
  type WarCollapseFeatureState,
  type WarCollapseFrameReport,
} from './reliability.js';
import {
  createTheme,
  exportCollapseTokens,
  resolveScopedTheme,
  type WarCollapseBrandInput,
  type WarCollapseBrandTheme,
} from './collapse-theme.js';
import { WarElement } from '../../base/war-element.js';
import { devWarn } from '../../base/dev-warn.js';
import { Messages } from '@warlockcode/warui-core';
import {
  abbreviateLabel,
  arrowMove,
  CollapseText,
  formatMeasure,
  formatWhen,
  labelDirection,
  parseDate,
  parseNumber,
  scriptLineHeight,
  truncateMiddle,
  validLocale,
} from './collapse-locale.js';
import { forcedColors, reducedMotion } from '../../base/styles.js';
import { en as collapseEnglish } from '@warlockcode/warui-core/i18n/messages/collapse';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';

registerMessages('collapse', 'en', collapseEnglish);

const interactiveHeaderContent =
  'a[href], button, input, select, textarea, summary, label, [tabindex], [contenteditable], [role], [data-collapse-action]';
const copy = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : '';
const collapseThemes = ['light', 'dark', 'auto', 'high-contrast'] as const;
const collapseDensities = ['compact', 'comfortable', 'spacious'] as const;
const collapsePalettes = [
  'none',
  'sequential',
  'diverging',
  'categorical',
  'custom',
] as const;

export type WarCollapseTheme = (typeof collapseThemes)[number];
export type WarCollapseDensity = (typeof collapseDensities)[number];
export type WarCollapsePalette = (typeof collapsePalettes)[number];

export type WarCollapseAnimation =
  'height' | 'fade' | 'slide' | 'scale' | 'none';
export type WarCollapseSource =
  | 'trigger'
  | 'method'
  | 'property'
  | 'hover'
  | 'focus'
  | 'hash'
  | 'outside'
  | 'keyboard'
  | 'reset';
export type WarCollapseAnnounceLevel = 'off' | 'brief' | 'verbose';
export type WarCollapseTextAlternative = 'none' | 'visible' | 'assistive';
export type WarCollapseMotion = 'auto' | 'reduce' | 'full';
export type WarCollapseSize = 'sm' | 'md' | 'lg';
export type { WarCollapsePseudo } from './collapse-locale.js';
/** One documented key, published for help screens. */
export interface WarCollapseKey {
  key: string;
  action: 'toggle' | 'close' | 'dismiss-tooltip';
  description: string;
}
/** Name, state and position of the disclosure, as exposed to assistive technology. */
export interface WarCollapseItemState {
  name: string;
  expanded: boolean;
  disabled: boolean;
  position: number | null;
  size: number | null;
}
/** A pointer-only action with its non-pointer equivalent. */
export interface WarCollapseAlternative {
  pointer: string;
  key: string;
  description: string;
}
export interface WarCollapseToggleDetail {
  open: boolean;
  previous: boolean;
  source: WarCollapseSource;
}

interface ChangeSnapshot {
  name: string;
  open: boolean;
  disabled: boolean;
  loading: boolean;
  words: number;
}

const KEYMAP: readonly WarCollapseKey[] = Object.freeze([
  { key: 'Enter', action: 'toggle', description: 'Toggle the panel' },
  { key: 'Space', action: 'toggle', description: 'Toggle the panel' },
  { key: 'Escape', action: 'dismiss-tooltip', description: 'Dismiss details' },
  { key: 'Escape', action: 'close', description: 'Close the open panel' },
]);

type Persist = typeof import('./features/persist.js');

/**
 * Disclosure panel with a native trigger and optional animated content.
 * @tag war-collapse
 * @slot - Panel content.
 * @slot header - Supplemental header markup, composed separately from the trigger.
 * @slot actions - Independent controls at the logical end of the header.
 * @slot open-icon - Decorative icon when expanded.
 * @slot close-icon - Decorative icon when collapsed.
 * @slot loading-icon - Decorative icon while loading.
 * @slot loading - Placeholder while the panel content is loading.
 * @slot label - Trigger label. Avoid interactive descendants.
 * @slot empty - Empty panel message.
 * @csspart header - Header surface.
 * @csspart icon - Disclosure indicator.
 * @csspart trigger - Native disclosure button.
 * @csspart header - Header row.
 * @csspart title - Header title.
 * @csspart subtitle - Supporting text.
 * @csspart icon - Decorative disclosure indicator.
 * @csspart actions - Header actions container.
 * @csspart status - Text status badge.
 * @csspart progress - Progress indicator container.
 * @csspart panel - Controlled panel.
 * @csspart content - Inner content container.
 * @csspart tooltip - Hover and focus details.
 * @csspart description - Visually hidden description linked to the trigger.
 * @csspart alternative - Text alternative of the panel state.
 * @csspart live - Single polite live region.
 * @csspart label - Isolated trigger label.
 * @csspart meta - Formatted amount and date.
 * @csspart indicator - Open and closed indicator.
 * @csspart pseudo - Marker of the pseudo-locale test mode.
 * @attr {string} announce-level - `off | brief | verbose`; how much is announced.
 * @attr {string} text-alternative - `none | visible | assistive`.
 * @attr {string} motion - `auto | reduce | full`; auto follows the system preference.
 * @attr {string} size - `sm | md | lg`.
 * @attr {boolean} touch-targets - Guarantee a 44px minimum trigger size.
 * @attr {boolean} key-help - Add the key map to the trigger description.
 * @attr {string} tooltip - Details shown on hover and focus.
 * @attr {boolean} header-tooltip - Show full header text and hints when no tooltip text is specified.
 * @attr {boolean} show-on-focus - Show the tooltip on keyboard focus. Defaults to true.
 * @attr {number} item-position - 1-based position inside a set.
 * @attr {number} item-count - Size of the set.
 * @attr {string} locale - Language and formats of this element; defaults to the page language.
 * @attr {string} format-locale - Locale for numbers and dates when it differs from the language.
 * @attr {string} numbering-system - Digits to display, such as `arab` or `deva`.
 * @attr {string} amount - Number shown next to the label; digits of any system are accepted.
 * @attr {string} currency - ISO 4217 code that formats the amount as money.
 * @attr {string} unit - Intl unit, such as `kilometer`, that formats the amount.
 * @attr {string} unit-system - `metric | imperial`; converts known units.
 * @attr {string} date - Timestamp or ISO date shown next to the label.
 * @attr {boolean} relative-date - Show the date relative to now.
 * @attr {string} calendar - Calendar of the date, such as `islamic` or `buddhist`.
 * @attr {string} time-zone - IANA time zone of the date.
 * @attr {string} bidi - `auto | ltr | rtl`; direction of the isolated label.
 * @attr {boolean} isolate - Isolate the label from the surrounding direction. Defaults to true.
 * @attr {number} max-label-length - Shorten longer labels in the middle; the full name stays accessible.
 * @attr {boolean} abbreviate - Use initials instead of middle truncation.
 * @attr {string} pseudo-locale - `off | expand | mirror | full`; layout test mode.
 * @attr {string} writing-mode - `horizontal-tb | vertical-rl | vertical-lr | sideways-rl | sideways-lr`.
 * @attr {number} line-height - Line height; 0 picks one that fits the script.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-before-toggle - Cancelable user or method request.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-toggle-request - State request in controlled mode.
 * @fires {CustomEvent<{ open: boolean; previous: boolean; source: 'trigger' | 'method' | 'property' | 'hover' | 'focus' | 'hash' | 'outside' | 'keyboard' | 'reset' }>} war-toggle - Completed change following motion.
 * @fires {CustomEvent<{ key: string, action: string }>} war-key - A documented key was handled.
 * @fires {CustomEvent<{ summary: string }>} war-change-summary - A change summary was produced.
 * @fires {CustomEvent<{ key: string, move: 'previous' | 'next' }>} war-navigate - An arrow key asked to move to the previous or next item; horizontal arrows mirror in right-to-left text.
 * @fires {CustomEvent<{ locale: string, previous: string, direction: 'ltr' | 'rtl' }>} war-locale-change - The language or writing direction changed.
 * @cssproperty --war-collapse-fill - Trigger background.
 * @cssproperty --war-collapse-text - Trigger foreground.
 * @cssproperty --war-collapse-stroke - Trigger border color.
 * @cssproperty --war-collapse-panel-fill - Panel background.
 * @cssproperty --war-collapse-panel-text - Panel foreground.
 * @cssproperty --war-collapse-radius - Trigger corner radius.
 * @cssproperty --war-collapse-border-width - Trigger border width.
 * @cssproperty --war-collapse-padding - Trigger padding.
 * @cssproperty --war-collapse-content-padding - Panel padding.
 * @cssproperty --war-collapse-gap - Gap in the trigger.
 * @cssproperty --war-collapse-target-size - Minimum trigger height, bounded to at least 2.75rem.
 * @cssproperty --war-collapse-elevation - Trigger shadow.
 * @cssproperty --war-collapse-font-family - Text font family.
 * @cssproperty --war-collapse-font-size - Text font size before fontScale.
 * @cssproperty --war-collapse-font-numeric - Numeric figure style.
 * @cssproperty --war-collapse-label-weight - Trigger label weight.
 * @cssproperty --war-collapse-line-height - Text line height.
 * @cssproperty --war-collapse-focus-width - Trigger focus outline width.
 * @cssproperty --war-collapse-focus-color - Trigger focus outline color.
 * @cssproperty --war-collapse-focus-offset - Trigger focus outline offset.
 * @cssproperty --war-collapse-palette-accent - Leading edge color.
 * @cssproperty --war-collapse-palette-width - Leading edge width.
 * @fires war-collapse-change - Completed state with the panel ID.
 * @fires war-collapse-interaction - Plain local interaction details.
 */
export class WarCollapse extends WarElement {
  /** Loaded when `persistKey` is set; `collapse/full` loads all. */
  static override features = defineFeatures({
    persist: {
      props: { persistKey: undefined },
      load: () => import('./features/persist.js'),
    },
  });

  static override properties = {
    open: { type: Boolean, reflect: true },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    controlled: { type: Boolean },
    disabled: { type: Boolean, reflect: true },
    duration: { type: Number },
    easing: { type: String },
    animation: { type: String },
    lazy: { type: Boolean },
    keepMounted: {
      attribute: 'keep-mounted',
      converter: (value: string | null) => value !== 'false',
    },
    loading: { type: Boolean, reflect: true },
    theme: { type: String, reflect: true },
    brand: { type: String },
    density: { type: String, reflect: true },
    tone: { type: String, reflect: true },
    appearance: { type: String, reflect: true },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    palette: { type: String, reflect: true },
    colorScale: { type: Number, attribute: 'color-scale', reflect: true },
    fontScale: { type: Number, attribute: 'font-scale' },
    empty: { state: true },
    label: { type: String },
    header: { type: String },
    subtitle: { type: String },
    icon: { type: String },
    iconPosition: { type: String, attribute: 'icon-position' },
    openIcon: { type: String, attribute: 'open-icon' },
    closeIcon: { type: String, attribute: 'close-icon' },
    loadingIcon: { type: String, attribute: 'loading-icon' },
    disabledReason: { type: String, attribute: 'disabled-reason' },
    status: { type: String },
    stickyHeader: { type: Boolean, attribute: 'sticky-header', reflect: true },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
    headingLevel: { type: Number, attribute: 'heading-level' },
    triggerArea: { type: String, attribute: 'trigger-area' },
    progress: { type: Number },
    progressLabel: { type: String, attribute: 'progress-label' },
    headerTooltip: { type: Boolean, attribute: 'header-tooltip' },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    hint: { type: String },
    trigger: { type: String },
    enterDelay: { type: Number, attribute: 'enter-delay' },
    leaveDelay: { type: Number, attribute: 'leave-delay' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    openOnHash: { type: Boolean, attribute: 'open-on-hash' },
    closeOnOutside: { type: Boolean, attribute: 'close-on-outside' },
    autoHeight: { type: Boolean, attribute: 'auto-height' },
    announceLevel: { type: String, attribute: 'announce-level' },
    textAlternative: { type: String, attribute: 'text-alternative' },
    motion: { type: String },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    keyHelp: { type: Boolean, attribute: 'key-help' },
    tooltip: { type: String },
    showOnFocus: {
      attribute: 'show-on-focus',
      converter: (value: string | null) => value !== 'false',
    },
    itemPosition: { type: Number, attribute: 'item-position' },
    itemCount: { type: Number, attribute: 'item-count' },
    accessibleLabel: { type: String, attribute: 'aria-label' },
    labelledby: { type: String },
    locale: { type: String },
    formatLocale: { type: String, attribute: 'format-locale' },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    amount: { converter: (value: string | null) => parseNumber(value) },
    currency: { type: String },
    unit: { type: String },
    unitSystem: { type: String, attribute: 'unit-system' },
    date: { type: String },
    relativeDate: { type: Boolean, attribute: 'relative-date' },
    calendar: { type: String },
    timeZone: { type: String, attribute: 'time-zone' },
    bidi: { type: String },
    isolate: {
      converter: (value: string | null) => value !== 'false',
    },
    maxLabelLength: { type: Number, attribute: 'max-label-length' },
    abbreviate: { type: Boolean },
    pseudoLocale: { type: String, attribute: 'pseudo-locale', reflect: true },
    writingMode: { type: String, attribute: 'writing-mode', reflect: true },
    lineHeight: { type: Number, attribute: 'line-height' },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    collator: { attribute: false },
    messages: { attribute: false },
    liveText: { state: true },
    tooltipVisible: { state: true },
    maxHeight: { type: Number, attribute: 'max-height' },
    persistKey: { type: String, attribute: 'persist-key' },
    hashSync: { type: String, attribute: 'hash-sync' },
    orientation: { type: String, reflect: true },
    collapsedSize: { type: Number, attribute: 'collapsed-size' },
    lines: { type: Number },
    autoToggle: { type: Boolean, attribute: 'auto-toggle' },
    printExpand: { type: Boolean, attribute: 'print-expand', reflect: true },
    validation: { type: Number },
    overflows: { state: true },
    revealed: { state: true },
    mounted: { state: true },
    renderBudget: { type: Number, attribute: 'render-budget' },
    testHooks: { type: Boolean, attribute: 'test-hooks', reflect: true },
    fixedLocale: { type: String, attribute: 'fixed-locale' },
    resizeMode: { type: String, attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
    invalid: { type: Boolean, reflect: true },
    emptyText: { type: String, attribute: 'empty-text' },
    lazyParts: { type: Boolean, attribute: 'lazy-parts' },
    diagnose: { type: Boolean },
    clock: { attribute: false },
    contentProvider: { attribute: false },
    partsReady: { state: true },
    providing: { state: true },
  };

  static override styles = [
    WarElement.styles,
    forcedColors,
    reducedMotion,
    css`
      :host([data-dir='rtl']) {
        direction: rtl;
      }
      :host([data-dir='ltr']) {
        direction: ltr;
      }
      button,
      [part='panel'] {
        writing-mode: var(--war-collapse-writing-mode, horizontal-tb);
        line-height: var(--war-collapse-line-height, normal);
      }
      :host([writing-mode^='vertical']) button,
      :host([writing-mode^='sideways']) button {
        inline-size: auto;
        block-size: 100%;
        padding-block: var(--war-space-md, 0.75rem);
        padding-inline: 0;
      }
      [part='label'] {
        flex: 1 1 auto;
        min-inline-size: 0;
        overflow-wrap: anywhere;
        unicode-bidi: isolate;
      }
      [part='meta'] {
        white-space: nowrap;
        unicode-bidi: isolate;
        font-variant-numeric: tabular-nums;
      }
      [part='indicator'] {
        text-orientation: upright;
      }
      [part='pseudo'] {
        font-size: 0.7em;
        border: 1px dashed currentcolor;
        padding-inline: 0.25em;
      }
      :host([hidden]),
      [hidden] {
        display: none;
      }
      [part='header'] {
        position: relative;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: var(--war-collapse-header-gap, var(--war-space-sm, 0.5rem));
        border: var(--war-border-width, 1px) solid
          var(--war-color-border, currentColor);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface, Canvas);
      }
      :host([sticky-header]) [part='header'] {
        position: sticky;
        inset-block-start: var(--war-collapse-sticky-offset, 0px);
        z-index: var(--war-collapse-header-z-index, 1);
      }
      .heading,
      .copy {
        flex: 1 1 0;
        min-inline-size: 0;
      }
      .heading.icon-only {
        flex: 0 0 auto;
      }
      .icon-only.icon-start {
        order: -1;
      }
      .copy.icon-only {
        padding-inline: var(--war-space-sm, 0.5rem);
        writing-mode: var(--war-collapse-writing-mode, horizontal-tb);
        line-height: var(--war-collapse-line-height, normal);
      }
      .visually-hidden {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      button {
        --war-collapse-min-size: 2.75rem;
        inline-size: 100%;
        border: var(--war-collapse-trigger-border, 0);
        border-radius: var(--war-radius-md);
        background: var(--war-collapse-trigger-background, transparent);
        color: inherit;
        font: inherit;
        text-align: start;
        display: flex;
        align-items: center;
        gap: var(--war-space-sm, 0.5rem);
        min-block-size: var(--war-collapse-min-size);
        min-inline-size: min(100%, var(--war-collapse-min-size));
        padding-inline: var(--war-space-md, 0.75rem);
        cursor: pointer;
      }
      [data-trigger-area='header']:not([data-disabled]) {
        cursor: pointer;
      }
      :host([size='sm']) button {
        --war-collapse-min-size: 2rem;
      }
      :host([size='lg']) button {
        --war-collapse-min-size: 3.25rem;
      }
      :host([touch-targets]) button,
      :host([touch-targets][size='sm']) button {
        --war-collapse-min-size: max(2.75rem, 44px);
      }
      @media (pointer: coarse) {
        button {
          --war-collapse-min-size: max(2.75rem, 44px);
        }
      }
      button:focus-visible {
        outline: var(--war-focus-ring-width, 2px) solid
          var(--war-color-focus, Highlight);
        outline-offset: 2px;
      }
      [part='alternative'] {
        padding: var(--war-space-sm, 0.5rem);
        border: var(--war-border-width, 1px) solid var(--war-color-border);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        overflow-wrap: anywhere;
        max-inline-size: 100%;
      }
      [part='alternative'] {
        display: block;
        margin-block-start: var(--war-space-xs, 0.25rem);
      }
      [part='panel'] {
        border-inline-start: var(--war-border-width, 1px) solid transparent;
      }
      button:disabled {
        color: var(--war-color-on-surface-subtle, inherit);
        cursor: default;
      }
      .title,
      :host([compact]) .subtitle,
      :host([compact]) [part='meta'] {
        display: none;
      }
      .subtitle {
        display: block;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .subtitle,
      .reason {
        font-size: var(--war-font-size-sm, 0.875em);
      }
      .reason {
        margin: 0;
        padding: 0 var(--war-space-sm, 0.5rem) var(--war-space-xs, 0.25rem);
        flex-basis: 100%;
        overflow-wrap: anywhere;
      }
      [part='icon'] {
        flex: 0 0 auto;
        display: inline-grid;
        place-items: center;
        min-inline-size: 1em;
      }
      .chevron {
        transition: transform 150ms ease;
      }
      [aria-expanded='true'] .chevron {
        transform: rotate(180deg);
      }
      [part='actions'],
      .extras,
      [part='progress'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-collapse-actions-gap, var(--war-space-xs, 0.25rem));
        max-inline-size: 100%;
        min-inline-size: 0;
      }
      [part='status'],
      [part='progress'] {
        padding-inline: var(--war-space-xs, 0.25rem);
        overflow-wrap: anywhere;
      }
      ::slotted([slot='actions']),
      ::slotted([slot='header']) {
        max-inline-size: 100%;
      }
      [part='status'] {
        border: 1px solid currentColor;
        border-radius: var(--war-radius-sm, 0.25rem);
      }
      progress {
        max-inline-size: min(6rem, 100%);
      }
      [part='tooltip'] {
        position: absolute;
        z-index: 2;
        inset-block-start: 100%;
        inset-inline-start: 0;
        max-inline-size: min(28rem, 100%);
        padding: var(--war-space-sm, 0.5rem);
        border: 1px solid currentColor;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface, Canvas);
        color: var(--war-color-on-surface, CanvasText);
        overflow-wrap: anywhere;
      }
      [part='tooltip'] p {
        margin: 0;
      }
      [part='content'] {
        display: flow-root;
        padding: var(--war-space-md, 0.75rem);
        overflow-wrap: anywhere;
      }
      [part='panel'] {
        max-block-size: var(--war-collapse-max-height, none);
        overflow: auto;
      }
      [part='panel'][data-preview] [part='content'] {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: var(--war-collapse-preview-lines);
        overflow: clip;
      }
      :host([orientation='horizontal']) {
        display: grid;
        grid-template-columns: max-content minmax(0, 1fr);
        align-items: start;
      }
      :host([orientation='horizontal']) [part='header'] {
        min-inline-size: var(--war-collapse-collapsed-size, 2.75rem);
      }
      :host([orientation='horizontal']) [part='panel'] {
        min-inline-size: 0;
      }
      @media print {
        :host([print-expand]) [part='panel'][hidden] {
          display: block;
        }
        :host([print-expand]) [part='panel'] {
          max-block-size: none;
          overflow: visible;
        }
        :host([print-expand]) [part='panel'][data-preview] [part='content'] {
          display: block;
        }
        :host([print-expand]) [part='actions'] {
          display: none;
        }
      }
      @media (forced-colors: active) {
        [part='header'] {
          border-color: ButtonText;
        }
        button:focus-visible {
          outline: 2px solid Highlight;
        }
        button:disabled {
          color: GrayText;
          border-color: GrayText;
        }
        [part='panel'],
        [part='tooltip'],
        [part='alternative'] {
          border-color: CanvasText;
        }
        [part='panel'] {
          border-inline-start-color: CanvasText;
        }
      }
    `,
    collapseStyles,
  ];

  /** Expanded state. Set it explicitly for host-owned state. */
  declare open: boolean | undefined;
  /** Starting state when open has no explicit value. */
  declare defaultOpen: boolean;
  /** Emit requests without mutating open until the host commits the change. */
  declare controlled: boolean;
  /** Disable activation by user or method. */
  declare disabled: boolean;
  /** Motion duration in milliseconds. */
  declare duration: number;
  /** A CSS timing function supported by the browser. */
  declare easing: string;
  /** Motion preset. */
  declare animation: 'height' | 'fade' | 'slide' | 'scale' | 'none';
  /** Wait until the first opening before composing content. */
  declare lazy: boolean;
  /** Keep content composed after closing. Defaults to true. */
  declare keepMounted: boolean;
  /** Present the loading placeholder while open. */
  declare loading: boolean;
  /** Local theme. Omit to inherit the page palette. */
  declare theme: WarCollapseTheme | undefined;
  /** Brand color (hex). Generates a contrast-checked theme applied to this element without inline styles. */
  declare brand: string | undefined;
  /** Local spacing density. Omit to inherit page density tokens. */
  declare density: WarCollapseDensity | undefined;
  /** Semantic color role. Omit both tone and appearance for the neutral surface. */
  declare tone: WarTone | undefined;
  /** Fill treatment. Defaults to filled when a tone is set. */
  declare appearance: WarAppearance | undefined;
  /** Text size in the shared t-shirt scale. */
  declare size: WarSize;
  /** Trigger corner treatment. Circle uses a full radius while retaining the full-width trigger. */
  declare shape: WarShape;
  /** Accent palette for the trigger and content edge. */
  declare palette: WarCollapsePalette;
  /** Accent index in the range 1–3. */
  declare colorScale: number;
  /** Frame budget in milliseconds for one update; see `perf`. */
  declare renderBudget: number;
  /** Adds stable `data-testid` hooks and records an event log. Off by default, so production builds carry no hooks. */
  declare testHooks: boolean;
  /** Pins the language and formats so output is identical in every environment. */
  declare fixedLocale: string;
  /** `observe` adapts to the container size; `off` never observes. */
  declare resizeMode: 'observe' | 'off';
  /** Container width in pixels below which the panel switches to its compact layout. 0 disables it. */
  declare minSize: number;
  /** Shows the invalid-data state in the panel. */
  declare invalid: boolean;
  /** Text shown when the panel has no content. */
  declare emptyText: string;
  /** Creates the heavy parts only once the element is visible. */
  declare lazyParts: boolean;
  /** Collects local timings and warnings for `diagnostics()`. Nothing leaves the page. */
  declare diagnose: boolean;
  /** Replaceable timer source, for repeatable tests. */
  declare clock: {
    now(): number;
    setTimeout(callback: () => void, delay?: number): number;
    clearTimeout(handle: number | undefined): void;
  };
  /** Produces the content when the panel opens. A failure shows an error state and keeps the last good content. */
  declare contentProvider:
    (() => string | Node | Promise<string | Node>) | undefined;
  declare private partsReady: boolean;
  declare private providing: boolean;
  /** Text size multiplier in the range 0.75–2. */
  declare fontScale: number;
  declare private empty: boolean;
  /** Accessible trigger label. */
  declare label: string;
  /** Visible title. Falls back to label and then Details. */
  declare header: string;
  /** Optional supporting line beneath the title. */
  declare subtitle: string;
  /** Built-in decorative indicator. */
  declare icon: 'plus' | 'chevron' | 'none';
  /** Logical placement of the disclosure indicator. */
  declare iconPosition: 'start' | 'end';
  /** Plain-text expanded indicator. The open-icon slot takes precedence. */
  declare openIcon: string;
  /** Plain-text collapsed indicator. The close-icon slot takes precedence. */
  declare closeIcon: string;
  /** Plain-text loading indicator. The loading-icon slot takes precedence. */
  declare loadingIcon: string;
  /** Explanation shown while trigger activation is disabled. */
  declare disabledReason: string;
  /** Plain-text status or count shown in a badge. */
  declare status: string;
  /** Keep the header in view within its nearest scrolling ancestor. */
  declare stickyHeader: boolean;
  /** Header offset from logical block-start in CSS pixels. */
  declare stickyOffset: number;
  /** Heading level from 1 through 6. Use 0 to omit heading semantics. */
  declare headingLevel: number;
  /** Whether the header surface or only the disclosure indicator toggles. */
  declare triggerArea: 'header' | 'icon';
  /** Completion from 0 through 100. Omit to hide the native progress bar. */
  declare progress: number | undefined;
  /** Accessible name for the progress indicator. */
  declare progressLabel: string;
  /** Show full header text and hints when no tooltip text is specified. */
  declare headerTooltip: boolean;
  /** Delay before opening the header tooltip, in milliseconds. */
  declare tooltipDelay: number;
  /** Optional tooltip hint, also available to assistive technology. */
  declare hint: string;
  /** Activate additionally on mouse hover when set to hover. */
  declare trigger: 'click' | 'hover';
  declare enterDelay: number;
  declare leaveDelay: number;
  declare openOnFocus: boolean;
  declare openOnHash: boolean;
  declare closeOnOutside: boolean;
  /** Recalculate the endpoint if content changes during height animation. */
  declare autoHeight: boolean;
  /** `off | brief | verbose`: how much of each change is announced. */
  declare announceLevel: 'off' | 'brief' | 'verbose';
  /** Expose the text form of the panel: `none | visible | assistive`. */
  declare textAlternative: 'none' | 'visible' | 'assistive';
  /** `auto` follows the system preference; `reduce` and `full` override it. */
  declare motion: 'auto' | 'reduce' | 'full';
  /** Guarantee a 44px minimum trigger size. */
  declare touchTargets: boolean;
  /** Add the key map to the trigger description. */
  declare keyHelp: boolean;
  /** Details shown on hover and focus. */
  declare tooltip: string;
  /** Show the tooltip when the trigger gains keyboard focus. */
  declare showOnFocus: boolean;
  /** 1-based position in a set (0 = none); exposes aria-posinset on the host. */
  declare itemPosition: number;
  declare itemCount: number;
  /** Accessible name from the aria-label attribute. */
  declare accessibleLabel: string;
  /** Id of an element, in the same tree as the host, that names the trigger. */
  declare labelledby: string;
  /** Language and formats of this element; defaults to the page language. */
  declare locale: string;
  /** Locale of numbers and dates when it differs from the language. */
  declare formatLocale: string;
  /** Digits to display, such as `arab`; data stays a plain number. */
  declare numberingSystem: string;
  /** Number shown next to the label. */
  declare amount: number | undefined;
  declare currency: string;
  declare unit: string;
  /** Converts known units to `metric` or `imperial`. */
  declare unitSystem: string;
  /** Timestamp or ISO date shown next to the label. */
  declare date: string | number;
  declare relativeDate: boolean;
  declare calendar: string;
  declare timeZone: string;
  declare bidi: 'auto' | 'ltr' | 'rtl';
  declare isolate: boolean;
  declare maxLabelLength: number;
  declare abbreviate: boolean;
  declare pseudoLocale: 'off' | 'expand' | 'mirror' | 'full';
  declare writingMode:
    | 'horizontal-tb'
    | 'vertical-rl'
    | 'vertical-lr'
    | 'sideways-rl'
    | 'sideways-lr';
  declare lineHeight: number;
  /** Intl.NumberFormat options of the amount. */
  declare numberFormat: Record<string, string | number | boolean>;
  /** Intl.DateTimeFormat options of the date. */
  declare dateFormat: Record<string, string | number | boolean>;
  /** Intl.Collator options of sortLabels(). */
  declare collator: Record<string, string | number | boolean>;
  /** Message catalogs by language, such as `{ es: { collapseDetails: '…' } }`. */
  declare messages: Record<string, Record<string, unknown>>;
  declare private liveText: string;
  declare private tooltipVisible: boolean;
  declare private revealed: boolean;
  declare private mounted: boolean;
  private source: WarCollapseSource = 'property';
  private running?: Animation;
  private hoverTimer?: number;
  private stopMotionWatch?: () => void;
  private transition?: Promise<boolean>;
  private beforeHeight = 0;
  private outsidePointer?: number;
  private readonly catalog = new Messages();
  private readonly i18n = new CollapseText(this, this.catalog, () => ({
    numberingSystem: this.numberingSystem,
    pseudo: this.pseudoLocale,
  }));
  private langOwned = false;
  private seenLocale?: { locale: string; direction: 'ltr' | 'rtl' };
  private pending = new Map<string, string>();
  private flushTimer?: number;
  private tooltipTimers: Partial<Record<'hover' | 'tooltip', number>> = {};
  private tooltipDismissed = false;
  private tooltipOpenTimer?: number;
  private positioned = false;
  private warned = false;
  private baseline?: ChangeSnapshot;
  private summary = '';
  private textObserver?: MutationObserver;
  private readonly meter = new FrameMeter();
  private diagRenders = 0;
  private diagWarnings: string[] = [];
  private readonly log: { name: string; detail: unknown; at: number }[] = [];
  private logCount = 0;
  private provided?: HTMLElement;
  private providedFailure?: unknown;
  private providedLoaded = false;
  private providedAttempt = 0;
  private readonly exporter = new LazyFeature(
    () => import('./export-state.js'),
    (state) => {
      this.featureState = state;
      this.setAttribute('feature-state', state);
      this.emit('feature-state', { feature: 'export', state });
    },
  );
  /** State of the lazily loaded export feature. */
  featureState: 'idle' | 'loading' | 'ready' | 'failed' = 'idle';
  private scopeObservers: MutationObserver[] = [];
  private brandSheet?: CSSStyleSheet;
  private brandStyle?: HTMLStyleElement;
  private tipState = { hover: false, tooltip: false, focus: false };

  /** Maximum content-region height in pixels. */
  declare maxHeight: number | undefined;
  /** Optional local-storage key for open state. */
  declare persistKey: string | undefined;
  /** History strategy for deep links opened by the user or an application. */
  declare hashSync: 'push' | 'replace' | undefined;
  /** Animate a horizontal sidebar or a vertical disclosure. */
  declare orientation: 'vertical' | 'horizontal';
  /** Minimum width of the collapsed handle in horizontal mode. */
  declare collapsedSize: number | undefined;
  /** Number of lines visible in the collapsed preview. */
  declare lines: number | undefined;
  /** Hide the trigger when a preview has no clipped content. */
  declare autoToggle: boolean;
  /** Include content from closed panels in browser printing. */
  declare printExpand: boolean;
  /** Host-reported count of invalid form fields in this panel. */
  declare validation: number | undefined;
  declare private overflows: boolean;
  private stopPreview?: () => void;

  constructor() {
    super();
    this.defaultOpen = false;
    this.controlled = false;
    this.disabled = false;
    this.duration = 200;
    this.easing = 'ease';
    this.animation = 'height';
    this.lazy = false;
    this.keepMounted = true;
    this.loading = false;
    this.size = 'md';
    this.shape = 'rounded';
    this.palette = 'none';
    this.colorScale = 1;
    this.renderBudget = 16;
    this.testHooks = false;
    this.fixedLocale = '';
    this.resizeMode = 'observe';
    this.minSize = 0;
    this.invalid = false;
    this.emptyText = '';
    this.lazyParts = false;
    this.diagnose = false;
    this.clock = systemClock;
    this.contentProvider = undefined;
    this.partsReady = false;
    this.providing = false;
    this.fontScale = 1;
    this.empty = true;
    this.label = '';
    this.header = '';
    this.subtitle = '';
    this.icon = 'plus';
    this.iconPosition = 'end';
    this.openIcon = '';
    this.closeIcon = '';
    this.loadingIcon = '';
    this.disabledReason = '';
    this.status = '';
    this.stickyHeader = false;
    this.stickyOffset = 0;
    this.headingLevel = 3;
    this.triggerArea = 'header';
    this.progressLabel = '';
    this.headerTooltip = false;
    this.tooltipDelay = 300;
    this.hint = '';
    this.trigger = 'click';
    this.enterDelay = 100;
    this.leaveDelay = 150;
    this.openOnFocus = false;
    this.openOnHash = false;
    this.closeOnOutside = false;
    this.autoHeight = true;
    this.announceLevel = 'brief';
    this.textAlternative = 'none';
    this.motion = 'auto';
    this.touchTargets = false;
    this.keyHelp = false;
    this.tooltip = '';
    this.showOnFocus = true;
    this.accessibleLabel = '';
    this.itemPosition = 0;
    this.itemCount = 0;
    this.labelledby = '';
    this.locale = '';
    this.formatLocale = '';
    this.numberingSystem = '';
    this.currency = '';
    this.unit = '';
    this.unitSystem = '';
    this.date = '';
    this.relativeDate = false;
    this.calendar = '';
    this.timeZone = '';
    this.bidi = 'auto';
    this.isolate = true;
    this.maxLabelLength = 0;
    this.abbreviate = false;
    this.pseudoLocale = 'off';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 0;
    this.numberFormat = {};
    this.dateFormat = {};
    this.collator = {};
    this.messages = {};
    this.liveText = '';
    this.tooltipVisible = false;
    this.revealed = false;
    this.mounted = false;
    this.orientation = 'vertical';
    this.autoToggle = false;
    this.printExpand = false;
    this.overflows = true;
  }

  /** Every key the component handles, for help screens. */
  static readonly keymap: readonly WarCollapseKey[] = KEYMAP;

  /** Native trigger, useful to host keyboard and focus adapters. */
  get triggerButton(): HTMLButtonElement | null {
    return this.shadowRoot?.querySelector('button') ?? null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    this.addEventListener('pointerenter', this.onPointerEnter);
    this.addEventListener('pointerleave', this.onPointerLeave);
    this.addEventListener('focusin', this.onFocus);
    this.addEventListener('keydown', this.onKeydown);
    const Observer = view?.MutationObserver;
    if (Observer) {
      this.textObserver = new Observer(() => {
        if (this.textAlternative !== 'none') this.requestUpdate();
      });
      this.textObserver.observe(this, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
    view?.addEventListener('hashchange', this.onHash);
    this.syncScopedTheme();
    this.disposables.add(() => this.unwatchScopes());
    this.observeContainer();
    if (this.lazyParts && !this.partsReady) {
      const stop = observeVisible(this, () => {
        this.partsReady = true;
      });
      this.disposables.add(stop);
    }
    this.ownerDocument.addEventListener('invalid', this.onInvalid, true);
    this.ownerDocument.addEventListener('pointerdown', this.onPointerDown);
    this.ownerDocument.addEventListener('pointerup', this.onPointerUp);
    this.disposables.add(() => {
      this.removeEventListener('pointerenter', this.onPointerEnter);
      this.removeEventListener('pointerleave', this.onPointerLeave);
      this.removeEventListener('focusin', this.onFocus);
      this.removeEventListener('keydown', this.onKeydown);
      this.textObserver?.disconnect();
      this.clock.clearTimeout(this.flushTimer);
      this.clock.clearTimeout(this.tooltipTimers.hover);
      this.clock.clearTimeout(this.tooltipTimers.tooltip);
      this.pending.clear();
      view?.removeEventListener('hashchange', this.onHash);
      this.stopPreview?.();
      this.ownerDocument.removeEventListener('invalid', this.onInvalid, true);
      this.ownerDocument.removeEventListener('pointerdown', this.onPointerDown);
      this.ownerDocument.removeEventListener('pointerup', this.onPointerUp);
      this.clock.clearTimeout(this.hoverTimer);
      this.clock.clearTimeout(this.tooltipOpenTimer);
      this.tooltipOpenTimer = undefined;
      this.tipState = { hover: false, tooltip: false, focus: false };
      this.tooltipDismissed = false;
      this.tooltipVisible = false;
      this.outsidePointer = undefined;
      this.stopMotionWatch?.();
      this.running?.cancel();
      this.running = undefined;
      this.revealed = this.open === true;
    });
    this.updateEmptyState();
    const EmptyObserver = view?.MutationObserver;
    if (EmptyObserver) {
      const observer = new EmptyObserver(this.updateEmptyState);
      observer.observe(this, {
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ['slot'],
        subtree: true,
      });
      this.disposables.add(() => observer.disconnect());
    }
    queueMicrotask(this.onHash);
  }

  /** Move focus to the trigger, the one stop of the disclosure. */
  override focus(options?: FocusOptions): void {
    const trigger = this.triggerButton;
    if (trigger) trigger.focus(options);
    else super.focus(options);
  }

  /** Name, state and position of the disclosure. */
  getItemState(): WarCollapseItemState {
    const position = this.itemPosition;
    const size = this.itemCount;
    const valid =
      Number.isInteger(position) &&
      Number.isInteger(size) &&
      position >= 1 &&
      position <= size;
    return {
      name: this.displayName,
      expanded: this.open === true,
      disabled: this.disabled === true,
      position: valid ? position : null,
      size: valid ? size : null,
    };
  }

  /** Pointer-only actions that are enabled, with the key that does the same. */
  get keyboardAlternatives(): readonly WarCollapseAlternative[] {
    const list: WarCollapseAlternative[] = [
      {
        pointer: 'click',
        key: 'Enter / Space',
        description: this.i18n.message('collapseAltClick'),
      },
    ];
    if (this.trigger === 'hover')
      list.push({
        pointer: 'hover',
        key: 'Enter / Space',
        description: this.i18n.message('collapseAltHover'),
      });
    if (this.closeOnOutside === true)
      list.push({
        pointer: 'outside click',
        key: 'Escape',
        description: this.i18n.message('collapseAltOutside'),
      });
    if (this.headerTooltip === true || copy(this.tooltip))
      list.push({
        pointer: 'tooltip hover',
        key: 'Tab',
        description: this.i18n.message('collapseAltTooltip'),
      });
    return list;
  }

  /** Writing direction in use: pseudo mirror, `dir`, the page or the language. */
  get direction(): 'ltr' | 'rtl' {
    if (this.pseudoLocale === 'mirror' || this.pseudoLocale === 'full')
      return 'rtl';
    if (this.getAttribute('dir')?.trim().toLowerCase() === 'auto')
      return labelDirection(this.headerTitle) ?? this.i18n.direction;
    return this.i18n.direction;
  }

  /** Replace or add messages for a language; returns the invalid keys with their problems. */
  setMessages(
    locale: string,
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const rejected = this.catalog.register(locale, catalog);
    this.requestUpdate();
    return rejected;
  }

  /** Format a message template (plain, plural or select) in the current language. */
  formatMessage(key: string, values?: Record<string, string | number>): string {
    return this.i18n.message(key, values);
  }

  /** Plural category (`one`, `few`, …) of a count in the current language. */
  pluralCategory(count: number): Intl.LDMLPluralRule {
    return new Intl.PluralRules(this.i18n.locale).select(count);
  }

  /** Sort labels by the locale's rules; empty or missing labels go last. */
  sortLabels(labels: readonly (string | null | undefined)[]): string[] {
    let collator: Intl.Collator;
    try {
      collator = new Intl.Collator(this.i18n.locale, this.collator);
    } catch {
      collator = new Intl.Collator(this.i18n.locale);
    }
    const text = labels.map((label) =>
      typeof label === 'string' ? label : '',
    );
    return text.sort((a, b) =>
      a && b ? collator.compare(a, b) : Number(!a) - Number(!b),
    );
  }

  /** The last summary produced by describeChanges(). */
  get changeSummary(): string {
    return this.summary;
  }

  /** The panel as text: name, state, position and content. */
  describe(): string {
    const text = this.contentText;
    const content = text
      ? this.i18n.message('collapseContent', {
          text: text.length > 300 ? `${text.slice(0, 300)}…` : text,
        })
      : this.i18n.message('collapseEmpty');
    return `${this.summaryText}. ${content}`;
  }

  /** Summarise what changed since the previous call and announce it. */
  describeChanges(): string {
    const now = this.snapshot();
    const before = this.baseline ?? now;
    this.baseline = now;
    const parts: string[] = [];
    const t = (key: string, values?: Record<string, string | number>) =>
      this.i18n.message(key, values);
    if (now.name !== before.name)
      parts.push(t('collapseRenamed', { name: now.name }));
    if (now.open !== before.open)
      parts.push(
        t('collapseNowState', {
          state: t(now.open ? 'collapseStateOpen' : 'collapseStateClosed'),
        }),
      );
    if (now.disabled !== before.disabled)
      parts.push(t(now.disabled ? 'collapseDisabled' : 'collapseEnabled'));
    if (now.loading !== before.loading)
      parts.push(
        t(now.loading ? 'collapseLoadingStarted' : 'collapseLoadingFinished'),
      );
    if (now.words !== before.words)
      parts.push(
        t(
          now.words > before.words ? 'collapseMoreWords' : 'collapseFewerWords',
          {
            n: Math.abs(now.words - before.words),
          },
        ),
      );
    this.summary = parts.length
      ? `${now.name}: ${parts.join('; ')}`
      : t('collapseNoChanges');
    this.requestUpdate();
    this.emit('change-summary', { summary: this.summary });
    this.announce(this.summary, 'summary');
    return this.summary;
  }

  /** Queue a message for the single polite live region; bursts are grouped. */
  announce(message: string, key = message): void {
    if (this.announceLevel === 'off' || !message) return;
    this.pending.set(key, message);
    this.clock.clearTimeout(this.flushTimer);
    this.flushTimer = this.clock.setTimeout(this.flush, 120);
  }

  private readonly flush = (): void => {
    this.liveText = [...this.pending.values()].join('. ');
    this.pending.clear();
  };

  private get numberLocale(): string {
    return validLocale(this.formatLocale) ?? this.i18n.locale;
  }

  /** Formatted amount and date; `long` gives the spoken form. */
  private metaText(long: boolean): string {
    const amount = formatMeasure(this.amount, {
      locale: this.numberLocale,
      numberFormat: this.numberFormat ?? {},
      numberingSystem: this.numberingSystem,
      currency: this.currency,
      unit: this.unit,
      unitSystem: this.unitSystem,
      long,
    });
    const when = formatWhen(parseDate(this.date), {
      locale: this.numberLocale,
      dateFormat: this.dateFormat ?? {},
      calendar: this.calendar,
      timeZone: this.timeZone,
      numberingSystem: this.numberingSystem,
      relative: this.relativeDate,
      now: new Date(),
    });
    return [amount, when].filter(Boolean).join(long ? '. ' : ' · ');
  }

  private get headerTitle(): string {
    return copy(this.header) || this.displayName;
  }

  /** Shorten the visible title while retaining the full accessible name. */
  private shortenTitle(title: string): string {
    const max = this.maxLabelLength;
    if (!(max >= 2)) return title;
    return this.abbreviate
      ? abbreviateLabel(title, max, this.i18n.locale)
      : truncateMiddle(title, max);
  }

  private renderName(shownTitle: string, title: string) {
    const text =
      shownTitle === title && !this.triggerName
        ? this.i18n.visible('collapseDetails')
        : shownTitle;
    return this.isolate === false
      ? text
      : html`<bdi part="label" dir=${this.bidi}>${text}</bdi>`;
  }

  private get contentText(): string {
    return (this.textContent ?? '').replace(/\s+/g, ' ').trim();
  }

  private get triggerName(): string {
    const label = typeof this.label === 'string' ? this.label.trim() : '';
    if (label) return label;
    const own = this.accessibleLabel?.trim();
    if (own) return own;
    const root = this.getRootNode() as Document | ShadowRoot;
    return (
      (this.labelledby ?? '')
        .split(/\s+/)
        .map((id) => (id ? root.getElementById?.(id)?.textContent?.trim() : ''))
        .filter(Boolean)
        .join(' ') || copy(this.header)
    );
  }

  private get displayName(): string {
    return this.triggerName || this.i18n.message('collapseDetails');
  }

  private get stateText(): string {
    return this.i18n.message(
      this.open === true ? 'collapseStateOpen' : 'collapseStateClosed',
    );
  }

  private get summaryText(): string {
    const { position, size } = this.getItemState();
    let text = `${this.displayName}, ${this.stateText}`;
    if (position !== null)
      text += `, ${this.i18n.message('collapsePosition', { position, size: size as number })}`;
    return text;
  }

  private snapshot(): ChangeSnapshot {
    const text = this.contentText;
    return {
      name: this.displayName,
      open: this.open === true,
      disabled: this.disabled === true,
      loading: this.loading === true,
      words: text ? text.split(' ').length : 0,
    };
  }

  /** Request a change. Resolve true once the committed change finishes. */
  toggle(open = this.open !== true): Promise<boolean> {
    return this.request(open, 'method');
  }

  /** Timing of recent updates against the frame budget. */
  get perf(): WarCollapseFrameReport {
    this.meter.budget = FrameMeter.validBudget(this.renderBudget);
    return this.meter.report();
  }

  protected override performUpdate(): void {
    const started = performance.now();
    super.performUpdate();
    const took = performance.now() - started;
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
  diagnostics(): WarCollapseDiagnostics {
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
    return {
      open: this.open === true,
      disabled: this.disabled === true,
      loading: this.loading === true,
      invalid: this.invalid === true,
      controlled: this.controlled === true,
      label: this.displayName,
      theme: this.scopedTheme ?? this.theme ?? 'auto',
      locale: this.i18n.locale,
      compact: this.hasAttribute('compact'),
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

  /** Release everything now and remove the element. Safe to call twice. */
  destroy(): void {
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
  }

  /** Last content error, if the provider failed. */
  get error(): Error | undefined {
    const failure = this.providedFailure;
    if (failure === undefined) return undefined;
    return failure instanceof Error
      ? failure
      : new Error(typeof failure === 'string' ? failure : 'Unknown error');
  }

  /** `error` while the last attempt failed, otherwise `none`. */
  get errorState(): 'none' | 'error' {
    return this.providedFailure === undefined ? 'none' : 'error';
  }

  /** Try the content provider again. Resolves true when it succeeded. */
  async retry(): Promise<boolean> {
    return this.loadProvided();
  }

  private async loadProvided(): Promise<boolean> {
    const provider = this.contentProvider;
    if (!provider || !this.isConnected) return false;
    const attempt = (this.providedAttempt += 1);
    this.providing = true;
    try {
      const value = await provider();
      if (attempt !== this.providedAttempt) return false;
      const holder = this.ownerDocument.createElement('div');
      holder.setAttribute('data-war-provided', '');
      if (typeof value === 'string') holder.textContent = value;
      else if (value instanceof Node) holder.append(value);
      else
        throw new TypeError(
          'The content provider returned an unsupported value',
        );
      this.provided?.remove();
      this.provided = holder;
      this.append(holder);
      this.providedFailure = undefined;
      this.providedLoaded = true;
      this.removeProvidedError();
      this.removeAttribute('data-error');
      return true;
    } catch (error) {
      if (attempt !== this.providedAttempt) return false;
      this.providedFailure = error;
      this.setAttribute('data-error', '');
      this.showProvidedError();
      this.emit('collapse-error', {
        error,
        attempt,
        message: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    } finally {
      if (attempt === this.providedAttempt) this.providing = false;
    }
  }

  private showProvidedError(): void {
    this.removeProvidedError();
    const box = this.ownerDocument.createElement('div');
    box.setAttribute('data-war-error', '');
    box.setAttribute('role', 'alert');
    const text = this.ownerDocument.createElement('span');
    text.textContent = this.i18n.message('collapseError');
    const retry = this.ownerDocument.createElement('button');
    retry.type = 'button';
    retry.textContent = this.i18n.message('collapseRetry');
    retry.addEventListener('click', () => void this.retry());
    box.append(text, ' ', retry);
    this.append(box);
  }

  private removeProvidedError(): void {
    this.querySelector(':scope > [data-war-error]')?.remove();
  }

  /** Export the panel state as text. The feature loads on first use and falls back to plain JSON if loading fails. */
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
        if (compact !== this.hasAttribute('compact'))
          this.toggleAttribute('compact', compact);
        this.emit('resize', { width, height, compact });
      }),
    );
  }

  /** Open the panel. Resolves true once the committed change finishes, false when refused. Safe before mount. */
  show(): Promise<boolean> {
    return this.request(true, 'method');
  }

  /** Close the panel. Resolves true once the committed change finishes, false when refused. Safe before mount. */
  hide(): Promise<boolean> {
    return this.request(false, 'method');
  }

  /** Theme tokens generated from a few brand values; see `createTheme()`. */
  static createTheme(input: WarCollapseBrandInput): WarCollapseBrandTheme {
    return createTheme(input);
  }

  /** Every token with its default, as plain text for design tools. */
  static exportTokens(): string {
    return exportCollapseTokens();
  }

  /** Every token, including the values generated from `brand`, as plain text. */
  exportTokens(): string {
    return exportCollapseTokens(
      this.brand ? createTheme({ brand: this.brand }).tokens : {},
    );
  }

  /** Theme currently followed from the nearest `data-theme` region, if any. */
  get scopedTheme(): string | undefined {
    return this.getAttribute('scoped-theme') ?? undefined;
  }

  private unwatchScopes(): void {
    for (const observer of this.scopeObservers) observer.disconnect();
    this.scopeObservers = [];
  }

  private syncScopedTheme(): void {
    this.unwatchScopes();
    const { theme, roots } = resolveScopedTheme(this);
    if (theme) this.setAttribute('scoped-theme', theme);
    else this.removeAttribute('scoped-theme');
    const Observer = this.ownerDocument.defaultView?.MutationObserver;
    if (!Observer) return;
    for (const root of roots) {
      const observer = new Observer(() => this.syncScopedTheme());
      observer.observe(root, {
        attributes: true,
        attributeFilter: ['data-theme', 'data-theme-owner'],
        subtree: true,
      });
      this.scopeObservers.push(observer);
    }
  }

  private applyBrand(): void {
    const root = this.shadowRoot;
    if (!root) return;
    const theme = this.brand ? createTheme({ brand: this.brand }) : undefined;
    const text = theme
      ? `:host {\n${Object.entries(theme.tokens)
          .map(([name, value]) => `${name}: ${value};`)
          .join('\n')}\n}`
      : '';
    // Adopted style sheets never need a nonce; the style element fallback carries it.
    if (
      Array.isArray(root.adoptedStyleSheets) &&
      typeof CSSStyleSheet !== 'undefined'
    ) {
      const sheets = root.adoptedStyleSheets.filter(
        (sheet) => sheet !== this.brandSheet,
      );
      if (text) {
        this.brandSheet ??= new CSSStyleSheet();
        this.brandSheet.replaceSync(text);
        sheets.push(this.brandSheet);
      }
      root.adoptedStyleSheets = sheets;
      return;
    }
    if (!text) {
      this.brandStyle?.remove();
      this.brandStyle = undefined;
      return;
    }
    this.brandStyle ??= this.ownerDocument.createElement('style');
    const nonce = this.nonce || this.getAttribute('nonce');
    if (nonce) this.brandStyle.setAttribute('nonce', nonce);
    this.brandStyle.textContent = text;
    root.append(this.brandStyle);
  }

  /** Restore the starting state. */
  reset(): Promise<boolean> {
    return this.request(this.defaultOpen === true, 'reset');
  }

  private async request(
    open: boolean,
    source: WarCollapseSource,
  ): Promise<boolean> {
    const previous = this.open === true;
    if (
      this.disabled === true ||
      typeof open !== 'boolean' ||
      open === previous
    )
      return false;
    const detail: WarCollapseToggleDetail = { open, previous, source };
    if (!this.emit('before-toggle', detail, { cancelable: true })) return false;
    if (collapseGroupRequests.get(this)?.(detail) === false) return false;
    this.source = source;
    if (this.controlled === true) {
      this.emit('toggle-request', detail);
      if (this.open !== open) {
        this.source = 'property';
        return false;
      }
    } else {
      this.open = open;
    }
    if (!this.isConnected) return true;
    await this.updateComplete;
    return this.open === open && ((await this.transition) ?? true);
  }

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (
      event.isComposing ||
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    )
      return;
    const onTrigger = event.composedPath()[0] === this.triggerButton;
    if (onTrigger && (event.key === 'Enter' || event.key === ' ')) {
      // A held key must not flicker the panel.
      if (event.repeat) event.preventDefault();
      else
        this.emit('key', {
          key: event.key === ' ' ? 'Space' : event.key,
          action: 'toggle',
        });
      return;
    }
    const move = onTrigger ? arrowMove(event.key, this.direction) : undefined;
    if (move) {
      this.emit('navigate', { key: event.key, move });
      return;
    }
    if (event.key !== 'Escape') return;
    if (this.tooltipVisible) {
      this.tooltipDismissed = true;
      this.syncTooltip();
      this.emit('key', { key: 'Escape', action: 'dismiss-tooltip' });
      event.preventDefault();
      event.stopPropagation();
    } else if (this.open === true && this.disabled !== true) {
      this.emit('key', { key: 'Escape', action: 'close' });
      event.stopPropagation();
      void this.request(false, 'keyboard');
    }
  };

  private get usesHeaderTooltip(): boolean {
    return this.headerTooltip === true && !copy(this.tooltip);
  }

  private syncTooltip(): void {
    const { hover, tooltip, focus } = this.tipState;
    if (!hover && !tooltip && !focus) this.tooltipDismissed = false;
    const fullHeader = this.usesHeaderTooltip;
    const hasContent = fullHeader
      ? Boolean(copy(this.hint)) ||
        this.shortenTitle(this.headerTitle) !== this.headerTitle ||
        Array.from(
          this.renderRoot.querySelectorAll<HTMLElement>('.title, .subtitle'),
        ).some((item) => item.scrollWidth > item.clientWidth)
      : Boolean(copy(this.tooltip));
    const shouldShow =
      (hover || tooltip || focus) && !this.tooltipDismissed && hasContent;
    if (!shouldShow || !fullHeader) {
      this.clock.clearTimeout(this.tooltipOpenTimer);
      this.tooltipOpenTimer = undefined;
      this.tooltipVisible = shouldShow;
    } else if (!this.tooltipVisible && this.tooltipOpenTimer === undefined) {
      this.tooltipOpenTimer = this.clock.setTimeout(
        () => {
          this.tooltipOpenTimer = undefined;
          this.tooltipVisible = true;
        },
        clamp(this.tooltipDelay, 0, 3000, 300),
      );
    }
  }

  private tipEnter(part: 'hover' | 'tooltip', event?: PointerEvent): void {
    if (event?.pointerType === 'touch') return;
    this.clock.clearTimeout(this.tooltipTimers.hover);
    this.clock.clearTimeout(this.tooltipTimers.tooltip);
    this.tipState[part] = true;
    this.tipState[part === 'tooltip' ? 'hover' : 'tooltip'] = false;
    this.syncTooltip();
  }

  private tipLeave(part: 'hover' | 'tooltip'): void {
    this.clock.clearTimeout(this.tooltipTimers[part]);
    // A short grace period lets the pointer travel onto the tooltip.
    this.tooltipTimers[part] = this.clock.setTimeout(() => {
      this.tipState[part] = false;
      this.syncTooltip();
    }, 150);
  }

  private readonly onTriggerFocus = (): void => {
    this.tipState.focus = this.showOnFocus !== false;
    this.syncTooltip();
  };

  private readonly onTriggerBlur = (): void => {
    this.tipState.focus = false;
    this.syncTooltip();
  };

  private syncItem(): void {
    const { position, size } = this.getItemState();
    if (position !== null && size !== null) {
      if (!this.hasAttribute('role') || this.positioned) {
        this.setAttribute('role', 'listitem');
        this.positioned = true;
      }
      this.setAttribute('aria-posinset', String(position));
      this.setAttribute('aria-setsize', String(size));
    } else if (this.positioned) {
      this.removeAttribute('role');
      this.removeAttribute('aria-posinset');
      this.removeAttribute('aria-setsize');
      this.positioned = false;
    }
  }

  private readonly onTrigger = (): void => {
    void this.request(this.open !== true, 'trigger');
  };

  private readonly onHeaderClick = (event: MouseEvent): void => {
    if (
      (this.triggerArea === 'icon' && this.icon !== 'none') ||
      event.defaultPrevented
    )
      return;
    for (const target of event.composedPath()) {
      if (target === event.currentTarget) break;
      if (
        target instanceof Element &&
        target.matches(
          `${interactiveHeaderContent}, slot[name=actions], [part=actions], [part=tooltip]`,
        )
      )
        return;
    }
    this.onTrigger();
  };

  private readonly onPointerEnter = (event: PointerEvent): void => {
    this.clock.clearTimeout(this.hoverTimer);
    if (this.trigger === 'hover' && event.pointerType === 'mouse') {
      this.hoverTimer = this.clock.setTimeout(
        () => {
          void this.request(true, 'hover');
        },
        clamp(this.enterDelay, 0, 3000, 100),
      );
    }
  };

  private readonly onPointerLeave = (event: PointerEvent): void => {
    this.clock.clearTimeout(this.hoverTimer);
    if (
      this.trigger === 'hover' &&
      event.pointerType === 'mouse' &&
      !this.matches(':focus-within')
    ) {
      this.hoverTimer = this.clock.setTimeout(
        () => {
          void this.request(false, 'hover');
        },
        clamp(this.leaveDelay, 0, 3000, 150),
      );
    }
  };

  private readonly onFocus = (event: FocusEvent): void => {
    const path = event.composedPath();
    if (
      this.openOnFocus === true &&
      (path.includes(this.triggerButton!) ||
        !path.some(
          (entry) =>
            entry instanceof Element && entry.getAttribute('part') === 'header',
        ))
    )
      void this.request(true, 'focus');
  };

  private readonly onHash = (): void => {
    if (!this.isConnected || (this.openOnHash !== true && !this.hashSync))
      return;
    const hash = this.ownerDocument.defaultView?.location.hash.slice(1);
    if (!hash) return;
    let id: string;
    try {
      id = decodeURIComponent(hash);
    } catch {
      return;
    }
    const target = this.ownerDocument.getElementById(id);
    if (id === this.id || (target && this.contains(target)))
      void this.request(true, 'hash');
  };

  private readonly onPointerDown = (event: PointerEvent): void => {
    this.outsidePointer =
      this.closeOnOutside === true && !event.composedPath().includes(this)
        ? event.pointerId
        : undefined;
  };

  private readonly onPointerUp = (event: PointerEvent): void => {
    if (
      this.outsidePointer !== undefined &&
      this.outsidePointer === event.pointerId &&
      !event.composedPath().includes(this)
    ) {
      void this.request(false, 'outside');
    }
    this.outsidePointer = undefined;
  };

  private get storageKey(): string {
    const key = copy(this.persistKey);
    return key ? `war-collapse:${key}` : '';
  }

  private loadOpen(): boolean | undefined {
    if (!this.storageKey || this.controlled) return undefined;
    try {
      const stored = this.ownerDocument.defaultView?.localStorage.getItem(
        this.storageKey,
      );
      return stored === 'true' ? true : stored === 'false' ? false : undefined;
    } catch {
      return undefined;
    }
  }

  private saveOpen(): void {
    if (!this.storageKey || this.controlled) return;
    this.feature<Persist>('persist')?.save(
      this.ownerDocument.defaultView,
      this.storageKey,
      this.open === true,
    );
  }

  private syncHash(detail: WarCollapseToggleDetail): void {
    const view = this.ownerDocument.defaultView;
    if (
      !view ||
      !this.hashSync ||
      !this.id ||
      !detail.open ||
      detail.source === 'hash'
    )
      return;
    const url = new URL(view.location.href);
    url.hash = encodeURIComponent(this.id);
    if (url.href !== view.location.href) {
      if (this.hashSync === 'replace')
        view.history.replaceState(view.history.state, '', url);
      else view.history.pushState(view.history.state, '', url);
    }
  }

  private readonly onInvalid = (event: Event): void => {
    if (
      !(event.target instanceof HTMLElement) ||
      event.target.closest('war-collapse') !== this
    )
      return;
    const field = event.target;
    if (!(
      field instanceof HTMLInputElement ||
      field instanceof HTMLSelectElement ||
      field instanceof HTMLTextAreaElement
    ))
      return;
    const first = Array.from(field.form?.elements ?? []).find(
      (control) =>
        (control instanceof HTMLInputElement ||
          control instanceof HTMLSelectElement ||
          control instanceof HTMLTextAreaElement) &&
        control.willValidate &&
        !control.validity.valid,
    );
    if (first !== field) return;
    void this.request(true, 'property').then((opened) => {
      if (opened && field.isConnected) field.focus();
    });
  };

  private get previewLines(): number {
    return typeof this.lines === 'number' && this.lines > 0
      ? Math.floor(clamp(this.lines, 1, 100))
      : 0;
  }

  private get preview(): boolean {
    return this.previewLines > 0 && this.orientation === 'vertical';
  }

  private updatePreview(): void {
    if (!this.autoToggle || !this.preview) return;
    const content =
      this.renderRoot.querySelector<HTMLElement>('[part=content]');
    if (!content) return;
    const height = parseFloat(
      this.ownerDocument.defaultView?.getComputedStyle(content).lineHeight ??
        '',
    );
    if (Number.isFinite(height) && height > 0) {
      this.overflows = content.scrollHeight > this.previewLines * height + 1;
    }
  }

  private observePreview(): void {
    this.stopPreview?.();
    this.stopPreview = undefined;
    if (!this.isConnected || !this.preview || !this.autoToggle) return;
    const content = this.renderRoot.querySelector('[part=content]');
    if (content)
      this.stopPreview = observeResize(content, () => this.updatePreview());
    this.updatePreview();
  }

  private measure(element: HTMLElement | null): number {
    if (!element) return 0;
    const rect = element.getBoundingClientRect();
    return this.orientation === 'horizontal' ? rect.width : rect.height;
  }

  private get animationDuration(): number {
    const reduce =
      this.motion === 'reduce' ||
      (this.motion !== 'full' &&
        this.ownerDocument.defaultView?.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        ).matches);
    return reduce || this.animation === 'none'
      ? 0
      : clamp(this.duration, 0, 5000, 200);
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    const pinned = validLocale(this.fixedLocale);
    if (pinned) {
      this.locale = pinned;
      this.formatLocale = pinned;
    }
    this.theme = enumOr(this.theme, collapseThemes, undefined);
    this.density = enumOr(this.density, collapseDensities, undefined);
    this.tone = enumOr(this.tone, WAR_TONES, undefined);
    this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    this.size = enumOr(this.size, WAR_SIZES, 'md');
    this.shape = enumOr(this.shape, WAR_SHAPES, 'rounded');
    this.palette = enumOr(this.palette, collapsePalettes, 'none');
    this.colorScale = Math.round(clamp(this.colorScale, 1, 3, 1));
    this.fontScale = clamp(this.fontScale, 0.75, 2, 1);
    if (!this.hasUpdated && this.open === undefined)
      this.open = this.loadOpen() ?? this.defaultOpen === true;
    else if (typeof this.open !== 'boolean')
      this.open = changed.get('open') === true;
    this.orientation = enumOr(
      this.orientation,
      ['vertical', 'horizontal'] as const,
      'vertical',
    );
    this.hashSync = enumOr(
      this.hashSync,
      ['push', 'replace'] as const,
      undefined,
    );
    this.animation = enumOr(
      this.animation,
      ['height', 'fade', 'slide', 'scale', 'none'] as const,
      'height',
    );
    this.trigger = enumOr(this.trigger, ['click', 'hover'] as const, 'click');
    this.icon = enumOr(this.icon, ['plus', 'chevron', 'none'] as const, 'plus');
    this.iconPosition = enumOr(
      this.iconPosition,
      ['start', 'end'] as const,
      'end',
    );
    this.triggerArea = enumOr(
      this.triggerArea,
      ['header', 'icon'] as const,
      'header',
    );
    this.announceLevel = enumOr(
      this.announceLevel,
      ['off', 'brief', 'verbose'] as const,
      'brief',
    );
    this.textAlternative = enumOr(
      this.textAlternative,
      ['none', 'visible', 'assistive'] as const,
      'none',
    );
    this.motion = enumOr(
      this.motion,
      ['auto', 'reduce', 'full'] as const,
      'auto',
    );
    if (typeof this.tooltip !== 'string') this.tooltip = '';
    this.pseudoLocale = enumOr(
      this.pseudoLocale,
      ['off', 'expand', 'mirror', 'full'] as const,
      'off',
    );
    this.bidi = enumOr(this.bidi, ['auto', 'ltr', 'rtl'] as const, 'auto');
    this.writingMode = enumOr(
      this.writingMode,
      [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
        'sideways-rl',
        'sideways-lr',
      ] as const,
      'horizontal-tb',
    );
    if (changed.has('locale')) this.syncLang();
    if (changed.has('messages'))
      for (const [language, catalog] of Object.entries(this.messages ?? {}))
        this.catalog.register(language, catalog);
    this.setAttribute('data-dir', this.direction);
    this.style.setProperty('--war-collapse-writing-mode', this.writingMode);
    const height =
      this.lineHeight > 0
        ? clamp(this.lineHeight, 0.5, 4, 1.5)
        : scriptLineHeight(this.i18n.locale);
    if (height)
      this.style.setProperty('--war-collapse-line-height', String(height));
    else this.style.removeProperty('--war-collapse-line-height');
    if (!this.warned && !this.triggerName && typeof this.label === 'string') {
      this.warned = true;
      devWarn(
        'war-collapse',
        'provide a label, aria-label or labelledby so the trigger has an accessible name.',
      );
    }
    if (!this.hasUpdated || changed.has('open')) {
      const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
      this.beforeHeight = this.measure(panel);
      this.revealed =
        this.open ||
        !!(this.hasUpdated && this.animationDuration && panel?.animate);
      this.mounted =
        this.open || (this.keepMounted && (this.mounted || !this.lazy));
      const active = this.shadowRoot?.activeElement;
      const pageActive = this.ownerDocument.activeElement;
      if (
        !this.open &&
        (panel?.contains(active ?? null) ||
          (pageActive &&
            [
              ...((
                panel?.querySelector(
                  'slot:not([name])',
                ) as HTMLSlotElement | null
              )?.assignedElements() ?? []),
            ].some((node) => node.contains(pageActive))))
      ) {
        this.triggerButton?.focus();
      }
    }
  }

  /** `locale` is the language of this element: it sets lang and refreshes at once. */
  private syncLang(): void {
    const locale = validLocale(this.locale);
    if (locale) {
      this.setAttribute('lang', locale);
      this.langOwned = true;
    } else if (this.langOwned) {
      this.removeAttribute('lang');
      this.langOwned = false;
    }
    this.i18n.refresh();
  }

  private reportLocale(): void {
    const locale = this.i18n.locale;
    const direction = this.direction;
    const before = this.seenLocale;
    this.seenLocale = { locale, direction };
    if (!before || (before.locale === locale && before.direction === direction))
      return;
    this.emit('locale-change', { locale, previous: before.locale, direction });
    let language = locale;
    try {
      language =
        new Intl.DisplayNames(locale, { type: 'language' }).of(locale) ??
        locale;
    } catch {
      // Keep the language tag.
    }
    this.announce(
      this.i18n.message('collapseLocaleChanged', { language }),
      'locale',
    );
  }

  protected override firstUpdated(): void {
    this.baseline = this.snapshot();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('brand')) this.applyBrand();
    if (
      this.contentProvider &&
      this.open === true &&
      !this.providedLoaded &&
      this.providedFailure === undefined &&
      !this.providing
    )
      void this.loadProvided();
    this.syncItem();
    this.reportLocale();
    if (
      changed.has('tooltip') ||
      changed.has('headerTooltip') ||
      changed.has('hint') ||
      changed.has('header') ||
      changed.has('subtitle') ||
      changed.has('label') ||
      changed.has('maxLabelLength') ||
      changed.has('abbreviate')
    )
      this.syncTooltip();
    if (changed.has('loading') && changed.get('loading') !== undefined) {
      if (this.announceLevel === 'verbose')
        this.announce(
          this.i18n.message(
            this.loading ? 'loading' : 'collapseLoadingFinished',
          ),
          'loading',
        );
    }
    if (
      changed.has('lines') ||
      changed.has('open') ||
      changed.has('autoToggle')
    )
      this.observePreview();
    const states = [this.open ? 'open' : 'closed'];
    if (this.disabled) states.push('disabled');
    if (this.loading) states.push('loading');
    if (this.empty) states.push('empty');
    this.setAttribute('data-state', states.join(' '));
    if (this.fontScale === 1)
      this.style.removeProperty('--collapse-font-scale');
    else
      this.style.setProperty('--collapse-font-scale', String(this.fontScale));
    const previous = changed.get('open');
    if (typeof previous !== 'boolean' || previous === this.open) return;
    const detail: WarCollapseToggleDetail = {
      open: this.open === true,
      previous,
      source: this.source,
    };
    this.source = 'property';
    this.announceState(detail.open);
    this.transition = this.runMotion(detail);
  }

  private announceState(open: boolean): void {
    if (this.announceLevel === 'off') return;
    const t = (key: string, values?: Record<string, string | number>) =>
      this.i18n.message(key, values);
    let message = t(open ? 'collapseExpanded' : 'collapseCollapsed', {
      name: this.displayName,
    });
    if (this.announceLevel === 'verbose') {
      const { position, size } = this.getItemState();
      if (position !== null)
        message += `. ${t('collapsePosition', { position, size: size as number })}`;
      if (open) message += `. ${t('collapseCloseHint')}`;
    }
    this.announce(message, 'state');
  }

  private async runMotion(detail: WarCollapseToggleDetail): Promise<boolean> {
    this.stopMotionWatch?.();
    this.stopMotionWatch = undefined;
    this.running?.cancel();
    this.running = undefined;
    const duration = this.animationDuration;
    const panel = this.renderRoot.querySelector<HTMLElement>('[part=panel]');
    const content =
      this.renderRoot.querySelector<HTMLElement>('[part=content]');
    if (panel && content && panel.animate && duration) {
      const from = this.beforeHeight;
      const to = detail.open ? this.measure(content) : 0;
      const keyframes = this.keyframes(from, to, detail.open);
      let effect: Animation;
      try {
        effect = panel.animate(keyframes, { duration, easing: this.easing });
      } catch {
        effect = panel.animate(keyframes, { duration, easing: 'ease' });
      }
      this.running = effect;
      if (detail.open && this.autoHeight && this.animation === 'height') {
        this.stopMotionWatch = observeResize(content, () => {
          if (
            this.running === effect &&
            effect.effect instanceof KeyframeEffect
          ) {
            effect.effect.setKeyframes(
              this.keyframes(from, this.measure(content), true),
            );
          }
        });
      }
      try {
        await effect.finished;
      } catch {
        return false;
      }
      if (this.running !== effect) return false;
      this.stopMotionWatch?.();
      this.stopMotionWatch = undefined;
      this.running = undefined;
    }
    if (this.open !== detail.open) return false;
    this.revealed = detail.open;
    if (!detail.open && !this.keepMounted) this.mounted = false;
    await this.updateComplete;
    if (!this.isConnected || this.open !== detail.open) return false;
    this.saveOpen();
    this.syncHash(detail);
    this.emit('toggle', detail);
    this.emit('collapse-change', { ...detail, id: this.id });
    if (detail.source !== 'property')
      this.emit('collapse-interaction', {
        open: detail.open,
        source: detail.source,
      });
    return true;
  }

  private keyframes(from: number, to: number, open: boolean): Keyframe[] {
    const enter = open ? 0 : 1;
    const exit = open ? 1 : 0;
    const dimension = this.orientation === 'horizontal' ? 'width' : 'height';
    const geometry = [
      { [dimension]: `${from}px`, overflow: 'clip' },
      { [dimension]: `${to}px`, overflow: 'clip' },
    ];
    if (this.animation === 'height') return geometry;
    const transform =
      this.animation === 'slide'
        ? 'translateY(-0.5rem)'
        : this.animation === 'scale'
          ? 'scale(0.97)'
          : 'none';
    return [
      { ...geometry[0], opacity: enter, transform: open ? transform : 'none' },
      { ...geometry[1], opacity: exit, transform: open ? 'none' : transform },
    ];
  }

  private renderIcon() {
    const state = this.loading ? 'loading' : this.open ? 'open' : 'close';
    const custom = copy(
      this.loading
        ? this.loadingIcon
        : this.open
          ? this.openIcon
          : this.closeIcon,
    );
    const fallback = this.loading
      ? '…'
      : this.icon === 'chevron'
        ? html`<svg
            class="chevron"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            focusable="false"
          >
            <path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="1.5" />
          </svg>`
        : this.open
          ? '−'
          : '+';
    return html`<span part="icon" aria-hidden="true">
      <span part="indicator" aria-hidden="true">
        <slot name=${`${state}-icon`}>${custom || fallback}</slot>
      </span>
    </span>`;
  }
  private readonly updateEmptyState = (): void => {
    this.empty = !Array.from(this.childNodes).some((node) =>
      node.nodeType === 1
        ? !(node as Element).getAttribute('slot')
        : node.nodeType === 3 && !!node.textContent?.trim(),
    );
  };

  protected override render() {
    const title = this.headerTitle;
    const shownTitle = this.shortenTitle(title);
    const meta = this.metaText(false);
    const spokenMeta = this.metaText(true);
    const details = html`
      ${meta ? html`<span part="meta" aria-hidden="true">${meta}</span>` : nothing}
      ${
        this.pseudoLocale !== 'off'
          ? html`<span part="pseudo" aria-hidden="true"
              >${this.pseudoLocale}</span
            >`
          : nothing
      }
    `;
    const slottedLabel = Array.from(this.children).find(
      (node) => node.getAttribute('slot') === 'label',
    );
    const subtitle = copy(this.subtitle);
    const status = copy(this.status);
    const reason = this.disabled === true ? copy(this.disabledReason) : '';
    const hint = this.usesHeaderTooltip ? copy(this.hint) : '';
    const tooltipText = copy(this.tooltip);
    const level =
      Number.isInteger(this.headingLevel) &&
      this.headingLevel >= 0 &&
      this.headingLevel <= 6
        ? this.headingLevel
        : 3;
    const iconOnly = this.triggerArea === 'icon' && this.icon !== 'none';
    const progress = Number.isFinite(this.progress)
      ? clamp(this.progress, 0, 100)
      : undefined;
    const labelCopy = html`<span class=${iconOnly ? 'copy icon-only' : 'copy'}>
      <span class="title" part="title"
        ><slot name="label">${this.renderName(shownTitle, title)}</slot></span
      >
      ${subtitle ? html`<span class="subtitle" id="subtitle" part="subtitle">${subtitle}</span>` : nothing}
    </span>`;
    const icon = this.icon === 'none' ? nothing : this.renderIcon();
    const describedBy = [
      subtitle && 'subtitle',
      status && 'status',
      reason && 'disabled-reason',
      hint && 'hint',
      'description',
      tooltipText && 'tooltip',
      this.textAlternative !== 'none' ? 'alternative' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const showPreview = this.preview && !this.open;
    const staticPreview = showPreview && this.autoToggle && !this.overflows;
    const validation = Math.floor(clamp(this.validation, 0, 10000));
    const layoutStyles = styleMap({
      '--war-collapse-sticky-offset': this.stickyHeader
        ? `${clamp(this.stickyOffset, 0, 1000)}px`
        : undefined,
      '--war-collapse-collapsed-size':
        this.collapsedSize === undefined
          ? undefined
          : `${clamp(this.collapsedSize, 44, 600, 44)}px`,
    });
    const panelStyles = styleMap({
      '--war-collapse-max-height':
        this.maxHeight === undefined
          ? undefined
          : `${clamp(this.maxHeight, 0, 2000)}px`,
      '--war-collapse-preview-lines': String(this.previewLines),
    });
    return html`
      <div
        part="header"
        data-trigger-area=${iconOnly ? 'icon' : 'header'}
        ?data-disabled=${this.disabled === true}
        style=${layoutStyles}
        ?hidden=${staticPreview}
        @click=${this.onHeaderClick}
        @pointerenter=${(event: PointerEvent) => {
          if (this.usesHeaderTooltip) this.tipEnter('hover', event);
        }}
        @pointerleave=${() => {
          if (this.usesHeaderTooltip) this.tipLeave('hover');
        }}
      >
        ${iconOnly ? html`${labelCopy}${details}` : nothing}
        <div
          class=${`heading ${iconOnly ? `icon-only icon-${this.iconPosition}` : ''}`}
          role=${level ? 'heading' : nothing}
          aria-level=${level || nothing}
        >
          <button
            id="trigger"
            data-testid=${this.testHooks ? 'collapse-trigger' : nothing}
            type="button"
            part="trigger base"
            data-state=${this.open === true ? 'open' : 'closed'}
            aria-label=${
              copy(slottedLabel?.textContent) ||
              (iconOnly || shownTitle !== this.displayName || !this.triggerName
                ? this.displayName
                : nothing)
            }
            aria-describedby=${describedBy || nothing}
            aria-expanded=${String(this.open === true)}
            aria-controls="panel"
            ?disabled=${this.disabled === true}
            @click=${this.onTrigger}
            @pointerenter=${(event: PointerEvent) => {
              if (!this.usesHeaderTooltip) this.tipEnter('hover', event);
            }}
            @pointerleave=${() => {
              if (!this.usesHeaderTooltip) this.tipLeave('hover');
            }}
            @focus=${this.onTriggerFocus}
            @blur=${this.onTriggerBlur}
          >
            ${this.iconPosition === 'start' ? icon : nothing}
            ${iconOnly ? nothing : html`${labelCopy}${details}`}
            ${this.iconPosition === 'end' ? icon : nothing}
          </button>
        </div>
        <span class="extras"><slot name="header"></slot></span>
        ${status ? html`<span part="status" id="status">${status}</span>` : nothing}
        ${
          progress === undefined
            ? nothing
            : html`<span part="progress">
                <progress
                  max="100"
                  value=${progress}
                  aria-label=${copy(this.progressLabel) || 'Progress'}
                ></progress>
                <span aria-hidden="true"
                  >${new Intl.NumberFormat(this.numberLocale, { style: 'percent', maximumFractionDigits: 1 }).format(progress / 100)}</span
                >
              </span>`
        }
        <span part="actions"><slot name="actions"></slot></span>
        ${validation ? html`<span part="validation">${validation} ${validation === 1 ? 'error' : 'errors'}</span>` : nothing}
        ${reason ? html`<p id="disabled-reason" class="reason">${reason}</p>` : nothing}
        ${hint ? html`<span id="hint" hidden>${hint}</span>` : nothing}
        ${
          this.usesHeaderTooltip || tooltipText
            ? html`<div
                id="tooltip"
                part="tooltip"
                role="tooltip"
                aria-hidden=${this.usesHeaderTooltip ? 'true' : nothing}
                ?hidden=${!this.tooltipVisible}
                @pointerenter=${(event: PointerEvent) => this.tipEnter('tooltip', event)}
                @pointerleave=${() => this.tipLeave('tooltip')}
              >
                ${
                  tooltipText ||
                  html`<p>${title}</p>
                    ${subtitle ? html`<p>${subtitle}</p>` : nothing}
                    ${hint ? html`<p>${hint}</p>` : nothing}`
                }
              </div>`
            : nothing
        }
      </div>
      <span id="description" part="description" class="visually-hidden"
        >${this.summaryText}${spokenMeta ? `. ${spokenMeta}` : ''}${
          this.keyHelp ? `. ${this.i18n.message('collapseKeyHelp')}` : ''
        }</span
      >
      ${
        this.textAlternative !== 'none'
          ? html`<div
              id="alternative"
              part="alternative"
              class=${this.textAlternative === 'assistive' ? 'visually-hidden' : ''}
            >
              ${this.describe()}
            </div>`
          : nothing
      }
      <div
        id="panel"
        part="panel"
        data-testid=${this.testHooks ? 'collapse-panel' : nothing}
        role="region"
        aria-labelledby="trigger"
        ?hidden=${!this.revealed && !showPreview}
        ?data-preview=${showPreview}
        style=${panelStyles}
        ?inert=${this.open !== true && !staticPreview}
        aria-busy=${String(this.loading === true)}
      >
        ${
          (this.mounted || this.revealed || this.preview || this.printExpand) &&
          (this.lazyParts !== true || this.partsReady || this.open === true)
            ? html`<div
                part="content"
                data-testid=${this.testHooks ? 'collapse-content' : nothing}
              >
                ${this.loading || this.providing ? html`<div role="status"><slot name="loading">${this.i18n.visible('loading')}…</slot></div>` : html`${this.invalid ? html`<div role="alert" part="invalid"><slot name="invalid">${this.i18n.visible('collapseInvalid')}</slot></div>` : nothing}<slot @slotchange=${() => this.updatePreview()}></slot>${this.empty ? html`<slot name="empty">${this.emptyText || 'No content.'}</slot>` : nothing}`}
              </div>`
            : nothing
        }
      </div>
      <div
        part="live"
        data-testid=${this.testHooks ? 'collapse-live' : nothing}
        class="visually-hidden"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        ${this.liveText}
      </div>
    `;
  }
}

defineWarElement('collapse', WarCollapse);
declare global {
  interface HTMLElementTagNameMap {
    'war-collapse': WarCollapse;
  }
  interface HTMLElementEventMap {
    'war-before-toggle': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle-request': CustomEvent<WarCollapseToggleDetail>;
    'war-toggle': CustomEvent<WarCollapseToggleDetail>;
    'war-key': CustomEvent<{ key: string; action: string }>;
    'war-change-summary': CustomEvent<{ summary: string }>;
    'war-navigate': CustomEvent<{ key: string; move: 'previous' | 'next' }>;
    'war-locale-change': CustomEvent<{
      locale: string;
      previous: string;
      direction: 'ltr' | 'rtl';
    }>;
    'war-collapse-change': CustomEvent<
      WarCollapseToggleDetail & { id: string }
    >;
    'war-collapse-interaction': CustomEvent<
      Pick<WarCollapseToggleDetail, 'open' | 'source'>
    >;
    'war-collapse-error': CustomEvent<{
      error: unknown;
      attempt: number;
      message: string;
    }>;
    'war-resize': CustomEvent<{
      width: number;
      height: number;
      compact: boolean;
    }>;
    'war-feature-state': CustomEvent<{
      feature: string;
      state: WarCollapseFeatureState;
    }>;
  }
}
