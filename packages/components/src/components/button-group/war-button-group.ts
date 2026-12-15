import {
  css,
  html,
  nothing,
  type CSSResultGroup,
  type PropertyValues,
} from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { defineWarElement } from '../../base/registration.js';
import {
  WAR_APPEARANCES,
  WAR_TONES,
  clamp,
  enumOr,
  toneStyles,
} from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  BUTTON_GROUP_DENSITIES,
  BUTTON_GROUP_STATES,
  BUTTON_GROUP_THEMES,
  buttonGroupPaletteScale,
  buttonGroupThemeStyles,
  createTheme,
  definePalette,
  fontScale as buildFontScale,
  inheritedButtonGroupDensity,
  inheritedDataThemeOnly,
  installButtonGroupThemeSheet,
  resolveButtonGroupTheme,
  sanitizeCssValue,
  type WarButtonGroupPaletteName,
  type WarButtonGroupResolvedTheme,
  type WarButtonGroupState,
  type WarButtonGroupTheme,
} from './button-group-theming.js';
import {
  Messages,
  formatMessage,
  validateMessage,
  type Message,
  type MessageValues,
} from '@warlockcode/warui-core';
import { detectDirection, resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import {
  BUTTON_GROUP_BIDI,
  BUTTON_GROUP_UNIT_SYSTEMS,
  BUTTON_GROUP_WRITING_MODES,
  abbreviateButtonLabel,
  formatButtonGroupBadge,
  formatButtonGroupDate,
  formatButtonGroupNumber,
  formatButtonGroupPercent,
  formatButtonGroupQuantity,
  formatValidatedMessage,
  normalizeNumericInput,
  pluralCategoryFor,
  sortByLocale,
  toPseudoLocale,
  validBcp47,
  weekStartForLocale,
} from './button-group-i18n.js';
import {
  CONFIRM_MODES,
  CONTENT_OVERFLOWS,
  MAX_REPEATS,
  isSafeHref,
  joinDescription,
  opensNewTab,
  repeatTiming,
  type ActionStatus,
} from './group-behaviour.js';
import {
  PATTERNS,
  PERSIST_STORAGES,
  buildPagerItems,
  clampPage,
  clearPersistedChoice,
  createInteractionPayload,
  defaultFormatOptions,
  defaultRangeOptions,
  defaultSegmentedOptions,
  detectShortcutConflicts,
  evaluateToolbarGroups,
  findTypeaheadMatch,
  isImeEvent,
  matchesShortcutEvent,
  nextRovingIndex,
  normalizeOptions,
  parseShortcutCombo,
  readPersistedChoice,
  reconcileOptionButtons,
  resolveDateRange,
  resolveStorage,
  writePersistedChoice,
  type ToolbarGroupMetric,
  type WarButtonGroupDateRange,
  type WarButtonGroupInteractionKind,
  type WarButtonGroupOption,
  type WarButtonGroupSplitItem,
  type WarButtonGroupToolbarState,
} from './button-group-toolbar.js';
import {
  overflowIndices,
  positionsFor,
  priorityOf,
  releaseInherited,
  syncInherited,
  type AppliedAttributes,
} from './group-layout.js';
import {
  INDICATORS,
  MODES,
  effective,
  limitsFor,
  parseList,
  refusal,
  sameList,
  sameValue,
  serialize,
  type LimitKind,
} from './group-selection.js';
import {
  ANNOUNCE_LEVELS,
  MOTIONS,
  TEXT_ALTERNATIVES,
  changeSummary as computeChangeSummary,
  describe as describeSnapshot,
  keyboardAlternatives as getKeyboardAlternatives,
  keymap as getKeymap,
  resolveExternalIds,
  resolveGroupKey,
  type ButtonGroupA11yMessages,
  type ButtonGroupA11ySnapshot,
  type ButtonGroupKeyBinding,
  type ButtonGroupPointerAlternative,
  type ButtonGroupTextFormat,
} from './button-group-a11y.js';
import {
  BUTTON_GROUP_EVENT_LOG_LIMIT,
  BUTTON_GROUP_RESIZE_MODES,
  BUTTON_GROUP_SAMPLING_METHODS,
  ButtonGroupRingLog,
  DEFAULT_BUTTON_GROUP_RENDER_BUDGET_MS,
  WAR_BUTTON_GROUP_REFERENCE_STATES,
  observeButtonGroupSize,
  observeButtonGroupVisibility,
  sharedButtonGroupObserverStats,
  systemButtonGroupClock,
  warButtonGroupTestHooks,
  windowButtonGroupItems,
  type WarButtonGroupClock,
  type WarButtonGroupDiagnostics,
  type WarButtonGroupErrorState,
  type WarButtonGroupFeature,
  type WarButtonGroupHealth,
  type WarButtonGroupLogEntry,
  type WarButtonGroupPerf,
  type WarButtonGroupSnapshot,
} from './button-group-reliability.js';
import { en as buttonGroupEnglish } from '@warlockcode/warui-core/i18n/messages/button-group';
import { registerMessages } from '../../base/messages.js';

registerMessages('button-group', 'en', buttonGroupEnglish);

const ORIENTATIONS = ['horizontal', 'vertical'] as const;
const SIZES = ['sm', 'md', 'lg'] as const;
const VARIANTS = [
  'primary',
  'secondary',
  'tertiary',
  'danger',
  'ghost',
  'link',
] as const;
const GAPS = ['none', 'xs', 'sm', 'md', 'lg'] as const;
const RESPONSIVE = ['none', 'wrap', 'stack'] as const;
const OVERFLOWS = ['none', 'menu'] as const;
const SEPARATORS = ['none', 'all', 'sections'] as const;
const STICKY = ['none', 'top', 'bottom'] as const;
const BADGE_POSITIONS = ['end', 'top-end', 'top-start'] as const;
const PALETTES = [
  'blues',
  'orange-blue',
  'okabe-ito',
  'brand',
  'sequential',
  'diverging',
  'categorical',
  'accessible',
] as const;
const BADGE_STYLE =
  'box-sizing:border-box;min-inline-size:1.25em;padding-inline:0.35em;border-radius:999px;font-size:0.75em;line-height:1.25em;font-weight:600;text-align:center;background:var(--war-button-group-badge-background,var(--war-color-danger));color:var(--war-button-group-badge-foreground,var(--war-color-on-danger));';
const BADGE_PLACE: Record<string, string> = {
  end: 'margin-inline-start:var(--war-space-xs);',
  'top-end':
    'position:absolute;inset-block-start:0;inset-inline-end:0;transform:translate(35%,-35%);',
  'top-start':
    'position:absolute;inset-block-start:0;inset-inline-start:0;transform:translate(-35%,-35%);',
};
const SR_ONLY =
  'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;';
const GENERATED =
  '[data-war-group-badge], [data-war-group-newtab], [data-war-group-check], [data-war-group-palette-cue], [data-war-group-formatted], [data-war-group-display]';
const LIGHT_CSP_CSS = `[data-war-group-badge]{${BADGE_STYLE}}[data-war-group-badge][data-war-group-badge-place='end']{${BADGE_PLACE.end}}[data-war-group-badge][data-war-group-badge-place='top-end']{${BADGE_PLACE['top-end']}}[data-war-group-badge][data-war-group-badge-place='top-start']{${BADGE_PLACE['top-start']}}[data-war-group-newtab]{${SR_ONLY}}`;
const MENU_ITEM =
  '[role^="menuitem"], button, a[href], war-button, [tabindex]:not([tabindex="-1"])';

const buttonGroupMessages = new Messages();

/** Detail of `war-localechange`. */
export interface WarButtonGroupLocaleChange {
  locale: string;
  direction: 'ltr' | 'rtl';
}

export type WarButtonGroupMenu = 'overflow' | 'menu';
/** Detail of `war-menu-toggle`. */
export interface WarButtonGroupMenuToggle {
  open: boolean;
  source: WarButtonGroupMenu;
}
/** Detail of `war-overflow-change`. */
export interface WarButtonGroupOverflowChange {
  count: number;
}
/** Detail of `war-responsive-change`. */
export interface WarButtonGroupResponsiveChange {
  mode: 'wrap' | 'stack';
  active: boolean;
}

/** Why the selection changed. */
export type WarButtonGroupChangeSource =
  | 'click'
  | 'clear'
  | 'select-all'
  | 'invert'
  | 'reset'
  | 'api';
/** Detail of `war-change-request` and `war-change`. */
export interface WarButtonGroupChange {
  /** The single selected value, or `null` when nothing is selected. */
  value: unknown;
  values: unknown[];
  previous: unknown[];
  source: WarButtonGroupChangeSource;
  /** Index (among all buttons) of the first selected button, or -1. */
  index: number;
  indices: number[];
}
/** Detail of `war-action`. */
export interface WarButtonGroupAction {
  value: unknown;
  index: number;
  button: HTMLElement;
}
/** Argument of `actionHandler`. */
export interface WarButtonGroupActionContext extends WarButtonGroupAction {
  /** Aborted on timeout or when the group is removed. */
  signal: AbortSignal;
}
/** Detail of `war-action-settled`. */
export interface WarButtonGroupActionSettled extends WarButtonGroupAction {
  status: ActionStatus;
  error?: unknown;
}
/** Detail of `war-limit`. */
export interface WarButtonGroupLimit {
  kind: 'min' | 'max';
  limit: number;
  value: unknown;
}
/** Detail of `war-button-group-announce`. */
export interface WarButtonGroupAnnounce {
  message: string;
  level: 'off' | 'minimal' | 'normal' | 'verbose';
}
/** Detail of `war-button-group-key`. */
export interface WarButtonGroupKey {
  key: string;
  action: string;
  button?: HTMLElement;
}
/** Detail of `war-button-group-change-summary`. */
export interface WarButtonGroupChangeSummary {
  summary: string;
}

const bool = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: unknown) => (value ? '' : 'false'),
};

/**
 * Groups `war-button` children into one control: joined or spaced, in a row or
 * a column, with shared size and style, optional overflow menu and dropdown.
 * @tag war-button-group
 * @attr {string} orientation - `horizontal` (default) or `vertical`. Invalid values fall back to `horizontal`.
 * @attr {boolean} attached - Joined buttons with shared borders (default true); `attached="false"` spaces them by `gap`.
 * @attr {string} gap - Space between spaced buttons: `none | xs | sm | md | lg` (default `sm` when not attached).
 * @attr {boolean} block - Fill the container; buttons share the width and long labels truncate.
 * @attr {boolean} equal-width - Every button gets the width of the widest one.
 * @attr {string} size - Size for every button: `sm | md | lg`. A button's own `size` wins (the default `md` counts as unset).
 * @attr {string} variant - Variant for every button. A button's own `variant` wins (the default `primary` counts as unset).
 * @attr {string} tone - Tone for every button. A button's own `tone` wins.
 * @attr {string} appearance - Appearance for every button. A button's own `appearance` wins.
 * @attr {string} responsive - `none` (default), `wrap` or `stack` when narrower than `breakpoint`.
 * @attr {number} breakpoint - Inline size in px under which `responsive` applies (default 480).
 * @attr {string} overflow - `none` (default) or `menu`: buttons that do not fit move into a "more" menu. `data-priority` on a button keeps it visible longer.
 * @attr {string} separator - `none` (default), `all` (a divider between buttons) or `sections` (before buttons with `data-group-section`). Decorative.
 * @attr {boolean} icon-only - Show every button as an icon; the button `label` becomes its tooltip.
 * @attr {string} label - Accessible name of the group, shown above it unless `hide-label`.
 * @attr {boolean} hide-label - Keeps `label` as the accessible name but hides it visually.
 * @attr {string} sticky - Pins the group to the `top` or `bottom` of its scroll container.
 * @attr {number} sticky-offset - Distance in px from the edge when sticky.
 * @attr {boolean} floating - Raised, rounded surface for a toolbar that floats.
 * @attr {string} menu-label - Accessible name of the dropdown segment (default "More actions").
 * @attr {string} overflow-label - Accessible name of the overflow trigger (default "More actions").
 * @attr {string} locale - BCP 47 locale for texts, numbers, dates, currencies, units and direction; defaults to the page language. Invalid values fall back safely.
 * @attr {string} numbering-system - Numbering system for formatted digits (such as `arab` or `deva`). Unsupported values fall back; data and events stay plain numbers.
 * @attr {string} calendar - Calendar system for date buttons and summaries (such as `gregory`, `islamic`, `hebrew`, `japanese`).
 * @attr {string} time-zone - IANA time zone for formatted dates (such as `UTC` or `Asia/Riyadh`).
 * @attr {string} currency - ISO 4217 currency code for quantity buttons and selected state (such as `USD`, `EUR`).
 * @attr {string} unit - Measurement unit for quantity buttons and selected state (such as `kilometer`, `kilogram`, `celsius`).
 * @attr {'metric' | 'imperial'} unit-system - Unit system (`metric | imperial`) for automatic unit conversion.
 * @attr {'isolate' | 'plaintext' | 'none'} bidi - Bidirectional text isolation mode (`isolate` default).
 * @attr {boolean} isolate - Enables bidirectional isolation for mixed-direction labels (default true).
 * @attr {number} abbreviate - Maximum grapheme length for button labels while keeping full labels in tooltips and assistive text.
 * @attr {boolean} pseudo-locale - Renders accented, lengthened pseudo-localised text for layout and overflow testing.
 * @attr {'horizontal-tb' | 'vertical-rl' | 'vertical-lr'} writing-mode - Writing mode for horizontal or vertical script layouts.
 * @attr {string} line-height - Line height override for tall or complex scripts.
 * @prop {Record<string, unknown>} messages - Message overrides for this group by key.
 * @attr {string} mode - `action` (default, independent buttons), `single` (one selected) or `multiple` (several selected). Selected buttons expose `aria-pressed`.
 * @attr {string} value - Selected value in `single` mode. A button's value is its `value` property (any type) or, when empty, its label.
 * @attr {string} values - Selected values in `multiple` mode (comma separated attribute, array property). Reported in button order.
 * @attr {string} default-value - Initial and reset value in `single` mode (when `value` was not set).
 * @attr {string} default-values - Initial and reset values in `multiple` mode (comma separated).
 * @attr {boolean} controlled - The host owns the selection: clicks only emit `war-change-request` and the host updates `value`/`values`.
 * @attr {boolean} required - The last selection cannot be cleared and the form value is required.
 * @attr {number} min - Minimum number of selected buttons in `multiple` mode (default 0).
 * @attr {number} max - Maximum number of selected buttons in `multiple` mode (default 0, no limit).
 * @attr {string} indicator - How selection shows: `fill` (default), `check`, `slider` (single mode) or `none`.
 * @attr {boolean} disabled - Disables every button and trigger of the group. A button's own `disabled` is kept.
 * @attr {boolean} readonly - Shows the state but ignores clicks; buttons stay focusable. Emits `war-blocked`.
 * @attr {string} disabled-reason - Visible explanation shown while `disabled`, linked as a description.
 * @attr {boolean} loading - Marks every button as loading (a button's own `loading` is kept).
 * @attr {number} tooltip-delay - Milliseconds before a `tooltip` shows on hover (default 500, focus shows it at once). Escape dismisses it.
 * @attr {number} badge-max - Counts above this show as `max+` (default 99).
 * @attr {string} badge-position - Where a button `badge` sits: `end` (default, after the label), `top-end` or `top-start`.
 * @attr {string} label-overflow - Long button content: `none` (default), `ellipsis` or `wrap`.
 * @attr {string} confirm-mode - How a button with `confirm` asks: `inline` (default, below the group) or `popover`.
 * @attr {number} action-timeout - Milliseconds after which an `actionHandler` that has not settled counts as failed (0, default, never).
 * @attr {number} repeat-delay - Milliseconds a `repeat` button is held before repeating starts (default 500).
 * @attr {number} repeat-interval - Milliseconds between repeats (default 100, at least 250 with reduced motion).
 * @attr {number} undo-duration - Milliseconds the undo offer of a button with `undo` stays (default 5000, paused while hovered or focused).
 * @attr {boolean} clearable - Shows a clear button while something is selected and clearing is allowed.
 * @attr {string} name - Form field name; the selected values are submitted under it.
 * @attr {string} pattern - Ready-to-use toolbar pattern: `none` (default), `format`, `segmented`, `pager` or `range`.
 * @attr {string} mixed-values - Comma-separated values rendered with mixed pressed state (`aria-pressed="mixed"`).
 * @attr {number} page - Current 1-based page for `pattern="pager"` (default 1).
 * @attr {number} total-pages - Total pages for `pattern="pager"` (default 1).
 * @attr {number} sibling-count - Sibling page buttons shown around the current page (default 1).
 * @attr {string} range-start - Custom range start ISO date (`YYYY-MM-DD`) for `pattern="range"`.
 * @attr {string} range-end - Custom range end ISO date (`YYYY-MM-DD`) for `pattern="range"`.
 * @attr {boolean} split-menu - Enables split button mode with remembered primary choice (also accepts an item array via `splitMenu`).
 * @attr {boolean} split-remember - Updates the primary button when a split menu item is chosen (default true).
 * @attr {boolean} roving - Enables single-tab-stop arrow/Home/End roving focus navigation.
 * @attr {boolean} roving-wrap - Wraps roving focus at the ends (default true).
 * @attr {boolean} shortcuts - Enables button `shortcut` keys and first-letter typeahead navigation.
 * @attr {string} persist-key - Storage key used to remember the last selection across reloads.
 * @attr {string} persist-storage - Storage backend for `persist-key`: `local` (default), `session` or `none`.
 * @attr {boolean} toolbar - Enables `role="toolbar"`, roving focus, and priority-based responsive collapse.
 * @attr {number} toolbar-priority - Collapse priority when coordinating multiple toolbar groups (higher stays expanded longer).
 * @attr {boolean} interaction - Emits analytics-free, plain-payload `war-button-group-interaction` events for host measurement.
 * @attr {string} announce-level - Live region verbosity: `off | minimal | normal | verbose` (default `normal`).
 * @attr {string} text-alternative - Exposes the readable state summary: `hidden` (default), `sr-only` or `visible`.
 * @attr {boolean} show-on-focus - Shows button tooltips immediately on keyboard focus (default true).
 * @attr {string} motion - Motion preference override: `auto` (default), `reduce` or `full`.
 * @attr {boolean} touch-targets - Enforces >= 44px touch targets and extra spacing between unattached buttons.
 * @attr {boolean} forced-colors - Applies forced-colours high-contrast preview styles using system colours.
 * @attr {boolean} pointer-disabled - Disables pointer input on the group while keeping keyboard navigation and activation active.
 * @attr {string} theme - Visual theme: `light | dark | auto | high-contrast`. `auto` follows the nearest `data-theme`/`data-war-theme` region, then the system preference.
 * @attr {string} density - Control spacing scale: `compact | comfortable | spacious`. Inherits from `data-war-density` / `data-density` when unset.
 * @attr {string} palette - Colour scale or categorical palette: `blues | orange-blue | okabe-ito | brand | sequential | diverging | categorical | accessible`.
 * @attr {number} font-scale - Typography scale multiplier (`0.5` to `3`, default `1`).
 * @attr {string} nonce - Content Security Policy nonce for strict style policies without inline styles.
 * Buttons accept these attributes (read by the group): `tooltip`, `badge`, `badge-label`, `confirm` (question), `confirm-label`, `undo` (message), `repeat`, `shortcut`, and `pressed` (a standalone toggle in `action` mode). Event order for one activation: `war-click` (button) then `war-select`, then `war-toggle` / `war-action` (action mode) or `war-change-request` and `war-change` (selection modes), followed by pattern-specific `war-button-group-*` events and `war-button-group-interaction` when `interaction` is set. Imperative `select()` order: `war-change-request` (cancelable) then `war-change`, then `war-button-group-interaction`.
 * @slot - `war-button` children.
 * @slot header - Custom header/label markup above the group; replaces `label` when provided.
 * @slot caption - Visible caption below the group, linked as its description.
 * @slot menu - Content of the dropdown segment; the segment shows only when it has content.
 * @slot tooltip - Custom tooltip markup replacing the default button tooltip text when provided.
 * @slot empty - Custom empty state markup shown when the group has no visible buttons.
 * @fires {CustomEvent<{value:unknown;index:number;button:HTMLElement;mode:string}>} war-select - A button was activated (any mode, links included), before its effect.
 * @fires {CustomEvent<{value:unknown;index:number;button:HTMLElement;reason:string}>} war-blocked - A click was ignored because the group is `readonly`.
 * @fires {CustomEvent<{value:unknown;index:number;button:HTMLElement;pressed:boolean}>} war-toggle - Cancelable, before a standalone toggle button changes `pressed`.
 * @fires {CustomEvent<{value:unknown;index:number;button:HTMLElement;loading:boolean}>} war-loading-change - `setLoading()` changed a button.
 * @fires {CustomEvent<{value:unknown;index:number;button:HTMLElement;status:string;error?:unknown}>} war-action-settled - The `actionHandler` finished (`success`, `error`, `timeout`).
 * @fires {CustomEvent<{value:unknown;index:number;button:HTMLElement;count:number}>} war-repeat - A held `repeat` button repeated.
 * @fires {CustomEvent<{state:string;value:unknown;index:number;button:HTMLElement}>} war-confirm - `ask` (cancelable), `accept` or `cancel` of a `confirm` button.
 * @fires {CustomEvent<{value:unknown;index:number;button:HTMLElement}>} war-undo - The user chose Undo; the host reverts the action.
 * @fires {CustomEvent<{value:unknown;index:number;button:HTMLElement;reason:string}>} war-undo-expire - The undo offer ended (`timeout`, `replaced` or `dismissed`).
 * @fires {CustomEvent<{value:unknown;values:unknown[];previous:unknown[];source:string;index:number;indices:number[]}>} war-change-request - Cancelable, before a user or method changes the selection. In controlled mode it is the only event.
 * @fires {CustomEvent<{value:unknown;values:unknown[];previous:unknown[];source:string;index:number;indices:number[]}>} war-change - The selection changed (not for property changes).
 * @fires {CustomEvent<{value:unknown;index:number;button:HTMLElement}>} war-action - A button was activated in `action` mode.
 * @fires {CustomEvent<{kind:string;limit:number;value:unknown}>} war-limit - A click was refused by `min`, `max` or `required`.
 * @fires {CustomEvent<{open:boolean;source:string}>} war-menu-toggle - Cancelable before a menu opens or closes.
 * @fires {CustomEvent<{count:number}>} war-overflow-change - The number of buttons in the overflow menu changed.
 * @fires {CustomEvent<{mode:string;active:boolean}>} war-responsive-change - The responsive rule became active or inactive.
 * @fires {CustomEvent<{page:number;previousPage:number;totalPages:number}>} war-button-group-page-change - Current page changed in `pattern="pager"`.
 * @fires {CustomEvent<{preset:string|null;start:string|null;end:string|null;valid:boolean;data:unknown}>} war-button-group-range-change - Selected or custom range resolved in `pattern="range"`.
 * @fires {CustomEvent<{value:unknown;label:string;remembered:boolean}>} war-button-group-split-select - An alternative was chosen from the split menu.
 * @fires {CustomEvent<{index:number;value:unknown;total:number}>} war-button-group-roving-change - Focus moved via roving keyboard navigation.
 * @fires {CustomEvent<{key:string;combo:string;value:unknown;index:number;kind:string}>} war-button-group-shortcut - A shortcut key or typeahead match targeted a button.
 * @fires {CustomEvent<{action:string;key:string;ok:boolean}>} war-button-group-persist - Selection state was loaded, saved or cleared in storage.
 * @fires {CustomEvent<{state:string;collapsedGroups:string[];availableWidth:number}>} war-button-group-toolbar-collapse - Toolbar priority collapse state changed.
 * @fires {CustomEvent<{kind:string;value:string|number|boolean|null;values:(string|number|boolean)[];index:number;pattern:string;mode:string;source:string;timestamp:number}>} war-button-group-interaction - Analytics-free plain interaction hook emitted when `interaction` is set.
 * @fires {CustomEvent<{message:string;level:string}>} war-button-group-announce - A polite announcement was flushed to the live region.
 * @fires {CustomEvent<{key:string;action:string;button?:HTMLElement}>} war-button-group-key - A documented keyboard shortcut was handled.
 * @fires {CustomEvent<{summary:string}>} war-button-group-change-summary - `describeChanges()` produced a change summary.
 * @fires {CustomEvent<{locale:string;direction:string}>} war-localechange - The effective locale or direction changed after rendering.
 * @fires {CustomEvent<{source:string;message:string;error:unknown;recoverable:boolean}>} war-button-group-error - Captured by the local error boundary.
 * @fires {CustomEvent<{localOnly:true;enabled:boolean}>} war-button-group-diagnostics - Local diagnostics report when diagnostics are enabled.
 * @csspart group - The element with `role="group"`.
 * @csspart header - Header wrapper containing the label or `header` slot.
 * @csspart label - Visible label.
 * @csspart empty - Empty state text when the group has no buttons.
 * @csspart caption - Caption wrapper.
 * @csspart button - Built-in buttons inside the group (triggers, menu items, confirm and undo buttons).
 * @csspart trigger - Overflow, dropdown and clear buttons.
 * @csspart clear - Clear selection button.
 * @csspart separator - Decorative separator before trailing group triggers.
 * @csspart tooltip - Tooltip of a button.
 * @csspart reason - Visible `disabled-reason`.
 * @csspart confirm - Confirmation prompt.
 * @csspart confirm-accept - Confirm button of the prompt.
 * @csspart confirm-cancel - Cancel button of the prompt.
 * @csspart undo - Undo offer.
 * @csspart undo-button - Undo button.
 * @csspart indicator - Sliding selection indicator.
 * @csspart feedback - Visible explanation of a refused click.
 * @csspart panel - Popup of the overflow and dropdown menus.
 * @csspart live-region - Single polite live region for announcements.
 * @csspart text-alternative - Readable text alternative summary of the group.
 * @csspart menu-item - Item button inside the overflow menu.
 * @csspart summary - Summary text when large button sets are windowed or sampled.
 * @csspart error - Error boundary alert banner.
 * @csspart retry - Retry button rendered by the error boundary.
 * @csspart state-message - Accessible guidance for empty, partial or invalid states.
 * @csspart feature-placeholder - Polite loading placeholder for lazy features.
 * @cssprop --war-button-group-background - Container background of the group.
 * @cssprop --war-button-group-surface - Surface background for sticky/floating groups, panels and prompts.
 * @cssprop --war-button-group-foreground - Text colour for labels, captions and surfaces.
 * @cssprop --war-button-group-border - Border colour for panels, prompts and dividers.
 * @cssprop --war-button-group-border-width - Border width of the group, triggers and overlays.
 * @cssprop --war-button-group-radius - Corner radius of the group, attached corners, indicator and overlays.
 * @cssprop --war-button-group-gap - Overrides the gap of a spaced group.
 * @cssprop --war-button-group-padding-inline - Inline padding of group controls.
 * @cssprop --war-button-group-padding-block - Block padding of floating groups and overlays.
 * @cssprop --war-button-group-control-size - Minimum block size of buttons and triggers.
 * @cssprop --war-button-group-shadow - Elevation shadow of the group.
 * @cssprop --war-button-group-floating-shadow - Elevation shadow of floating toolbars and popovers.
 * @cssprop --war-button-group-font-family - Font family of the group.
 * @cssprop --war-button-group-font-size - Base font size of the group.
 * @cssprop --war-button-group-font-weight - Font weight of labels and triggers.
 * @cssprop --war-button-group-line-height - Line height of group text.
 * @cssprop --war-button-group-numeric - Numeric figure style (`tabular-nums`).
 * @cssprop --war-button-group-separator - Colour of the separators.
 * @cssprop --war-button-group-badge-background - Background of button badges.
 * @cssprop --war-button-group-badge-foreground - Text colour of button badges.
 * @cssprop --war-button-group-selected-background - Background of selected buttons.
 * @cssprop --war-button-group-selected-foreground - Text colour of selected buttons.
 * @cssprop --war-button-group-tooltip-background - Background of the group tooltip.
 * @cssprop --war-button-group-tooltip-foreground - Text colour of the group tooltip.
 * @cssprop --war-button-group-focus-ring-width - Focus ring width.
 * @cssprop --war-button-group-focus-ring-color - Focus ring colour.
 * @cssprop --war-button-group-offset - Sticky edge offset.
 */
export class WarButtonGroup extends WarElement {
  // A getter keeps the wrapper generator from adding a string `v-model`: the value may be any type.
  static get formAssociated(): boolean {
    return true;
  }
  static development = false;
  static diagnosticsEnabled = false;
  static readonly referenceStates = WAR_BUTTON_GROUP_REFERENCE_STATES;
  static observerStats = sharedButtonGroupObserverStats;
  static get testHooks(): boolean {
    return warButtonGroupTestHooks.enabled;
  }
  static set testHooks(value: boolean) {
    warButtonGroupTestHooks.enabled = Boolean(value);
  }
  static override properties = {
    orientation: { reflect: true },
    attached: { converter: bool, reflect: true },
    gap: { reflect: true },
    block: { type: Boolean, reflect: true },
    equalWidth: { type: Boolean, attribute: 'equal-width', reflect: true },
    size: { reflect: true },
    variant: { reflect: true },
    tone: { reflect: true },
    appearance: { reflect: true },
    responsive: { reflect: true },
    breakpoint: { type: Number },
    overflow: { reflect: true },
    separator: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => (value === '' ? 'all' : value),
      },
    },
    iconOnly: { type: Boolean, attribute: 'icon-only', reflect: true },
    label: { reflect: true },
    hideLabel: { type: Boolean, attribute: 'hide-label', reflect: true },
    sticky: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => (value === '' ? 'top' : value),
      },
    },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
    floating: { type: Boolean, reflect: true },
    mode: { reflect: true },
    value: {},
    values: {
      converter: { fromAttribute: (value: string | null) => parseList(value) },
    },
    defaultValue: { attribute: 'default-value' },
    defaultValues: {
      attribute: 'default-values',
      converter: { fromAttribute: (value: string | null) => parseList(value) },
    },
    controlled: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    min: { type: Number },
    max: { type: Number },
    indicator: { reflect: true },
    clearable: { type: Boolean, reflect: true },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabledReason: { attribute: 'disabled-reason' },
    loading: { type: Boolean, reflect: true },
    tooltipDelay: { type: Number, attribute: 'tooltip-delay' },
    badgeMax: { type: Number, attribute: 'badge-max' },
    badgePosition: { attribute: 'badge-position', reflect: true },
    labelOverflow: { attribute: 'label-overflow', reflect: true },
    confirmMode: { attribute: 'confirm-mode', reflect: true },
    actionTimeout: { type: Number, attribute: 'action-timeout' },
    repeatDelay: { type: Number, attribute: 'repeat-delay' },
    repeatInterval: { type: Number, attribute: 'repeat-interval' },
    undoDuration: { type: Number, attribute: 'undo-duration' },
    actionHandler: { attribute: false },
    tip: { state: true },
    confirming: { state: true },
    undoing: { state: true },
    selected: { state: true },
    feedback: { state: true },
    menuLabel: { attribute: 'menu-label' },
    overflowLabel: { attribute: 'overflow-label' },
    locale: { reflect: true },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    calendar: { reflect: true },
    timeZone: { attribute: 'time-zone', reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    unitSystem: { attribute: 'unit-system', reflect: true },
    bidi: { reflect: true },
    isolate: {
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    abbreviate: { type: Number, reflect: true },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lineHeight: { attribute: 'line-height', reflect: true },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    collator: { attribute: false },
    messages: { attribute: false },
    openMenu: { state: true },
    overflowed: { state: true },
    narrow: { state: true },
    contentVersion: { state: true },
    pattern: { reflect: true },
    mixedValues: {
      attribute: 'mixed-values',
      converter: { fromAttribute: (value: string | null) => parseList(value) },
    },
    page: { type: Number, reflect: true },
    totalPages: { type: Number, attribute: 'total-pages', reflect: true },
    siblingCount: { type: Number, attribute: 'sibling-count' },
    rangeStart: { attribute: 'range-start', reflect: true },
    rangeEnd: { attribute: 'range-end', reflect: true },
    splitMenu: {
      attribute: 'split-menu',
      converter: {
        fromAttribute: (value: string | null) => {
          if (value === null || value === 'false') return false;
          if (value === '' || value === 'true') return true;
          try {
            const parsed: unknown = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : true;
          } catch {
            return true;
          }
        },
      },
    },
    splitRemember: { converter: bool, attribute: 'split-remember', reflect: true },
    roving: { type: Boolean, reflect: true },
    rovingWrap: { converter: bool, attribute: 'roving-wrap', reflect: true },
    shortcuts: {
      converter: {
        fromAttribute: (value: string | null) =>
          value !== null && value !== 'false',
      },
    },
    options: { attribute: false },
    optionFields: { attribute: false },
    persistKey: { attribute: 'persist-key', reflect: true },
    persistStorage: { attribute: 'persist-storage', reflect: true },
    toolbar: { type: Boolean, reflect: true },
    toolbarPriority: { type: Number, attribute: 'toolbar-priority' },
    toolbarRules: { attribute: false },
    interaction: { type: Boolean, reflect: true },
    splitRemembered: { state: true },
    toolbarState: { state: true },
    rangeInvalid: { state: true },
    announceLevel: { attribute: 'announce-level', reflect: true },
    textAlternative: { attribute: 'text-alternative', reflect: true },
    showOnFocus: { attribute: 'show-on-focus', converter: bool, reflect: true },
    motion: { reflect: true },
    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },
    forcedColors: { type: Boolean, attribute: 'forced-colors', reflect: true },
    pointerDisabled: { type: Boolean, attribute: 'pointer-disabled', reflect: true },
    liveMessage: { state: true },
    theme: { reflect: true },
    density: { reflect: true },
    palette: { reflect: true },
    customPalette: { attribute: false },
    fontScale: { type: Number, attribute: 'font-scale' },
    tokens: { attribute: false },
    brand: { attribute: false },
    nonce: {},
    renderBudget: { type: Number, attribute: 'render-budget' },
    maxPoints: { type: Number, attribute: 'max-points' },
    sampling: { reflect: true },
    windowing: { type: Boolean, reflect: true },
    windowOffset: { type: Number, attribute: 'window-offset' },
    animated: { converter: bool, reflect: true },
    lazyParts: { type: Boolean, attribute: 'lazy-parts', reflect: true },
    sharedObservers: { converter: bool, attribute: 'shared-observers' },
    lazy: { converter: bool },
    emptyMessage: { attribute: 'empty-content' },
    partial: { type: Boolean, reflect: true },
    partialContent: { attribute: 'partial-content' },
    invalid: { type: Boolean, reflect: true },
    invalidContent: { attribute: 'invalid-content' },
    resizeMode: { attribute: 'resize-mode', reflect: true },
    minSize: { type: Number, attribute: 'min-size' },
    fixedLocale: { attribute: 'fixed-locale' },
    clock: { attribute: false },
    focusReturn: { attribute: false },
    buttonFormatter: { attribute: false },
    compact: { state: true },
    partsReady: { state: true },
    errorInfo: { state: true },
    loadingFeature: { state: true },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    buttonGroupThemeStyles(),
    css`
      :host {
        display: inline-block;
        max-inline-size: 100%;
        --war-group-fill: var(--war-color-primary);
        --war-group-text: var(--war-color-on-primary);
        --war-group-stroke: var(--war-color-primary);
        color: var(--war-button-group-foreground, var(--war-color-on-surface));
        font-family: var(--war-button-group-font-family, var(--war-font-family));
        font-size: var(--war-button-group-font-size, var(--war-font-size-md));
        line-height: var(--war-button-group-line-height, var(--war-line-height-normal));
        font-variant-numeric: var(--war-button-group-numeric, tabular-nums);
      }
      :host([pointer-disabled]) [part='group'] {
        pointer-events: none;
      }
      :host([touch-targets]) {
        --war-control-block-size: 2.75rem;
      }
      :host([touch-targets]) [part='group']:not([data-attached]) {
        gap: max(var(--war-space-sm), var(--war-button-group-gap, var(--war-group-gap)));
      }
      :host([touch-targets]) .item {
        min-block-size: 2.75rem;
        display: flex;
        align-items: center;
      }
      @media (pointer: coarse) {
        :host {
          --war-control-block-size: 2.75rem;
        }
        [part='group']:not([data-attached]) {
          gap: max(var(--war-space-sm), var(--war-button-group-gap, var(--war-group-gap)));
        }
      }
      :host([hidden]) {
        display: none;
      }
      :host([size='sm']) {
        --war-button-group-font-size: var(--war-font-size-sm);
      }
      :host([size='md']) {
        --war-button-group-font-size: var(--war-font-size-md);
      }
      :host([size='lg']) {
        --war-button-group-font-size: var(--war-font-size-lg);
      }
      :host([data-density='compact']) {
        --war-control-block-size: 1.75rem;
        --war-control-padding-inline: var(--war-space-sm);
        --war-button-group-padding-inline: var(--war-space-sm);
        --war-button-group-padding-block: var(--war-space-2xs, 0.125rem);
      }
      :host([data-density='comfortable']) {
        --war-control-block-size: 2.25rem;
        --war-control-padding-inline: var(--war-space-md);
        --war-button-group-padding-inline: var(--war-space-md);
        --war-button-group-padding-block: var(--war-space-xs);
      }
      :host([data-density='spacious']) {
        --war-control-block-size: 2.75rem;
        --war-control-padding-inline: var(--war-space-lg);
        --war-button-group-padding-inline: var(--war-space-lg);
        --war-button-group-padding-block: var(--war-space-sm);
      }
      @media (pointer: coarse) {
        :host([data-density='compact']) .trigger,
        :host([data-density='compact']) .confirm-action {
          min-block-size: max(2.75rem, var(--war-control-block-size));
          min-inline-size: max(2.75rem, var(--war-control-block-size));
        }
      }
      :host([data-war-theme='high-contrast']),
      :host([data-region-theme='high-contrast']) {
        --war-border-width: 2px;
        --war-focus-width: 4px;
        --war-focus-ring-width: 4px;
        --war-button-group-border-width: 2px;
        --war-button-group-focus-ring-width: 4px;
      }
      :host([block]),
      :host([responsive='wrap']),
      :host([responsive='stack']),
      :host([overflow='menu']) {
        display: block;
      }
      :host([sticky='top']),
      :host([sticky='bottom']) {
        position: sticky;
        z-index: 1;
        background: var(--war-button-group-surface, var(--war-color-surface));
      }
      :host([sticky='top']) {
        inset-block-start: var(--war-button-group-offset, 0);
      }
      :host([sticky='bottom']) {
        inset-block-end: var(--war-button-group-offset, 0);
      }
      :host([floating]) {
        padding: var(--war-button-group-padding-block, var(--war-space-xs));
        border-radius: var(--war-button-group-radius, var(--war-radius-md));
        background: var(--war-button-group-surface, var(--war-color-surface));
        box-shadow: var(--war-button-group-floating-shadow, var(--war-button-group-shadow, var(--war-elevation-md)));
      }
      .wrap {
        position: relative;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='header'][hidden] {
        display: none;
      }
      [part='label'] {
        display: block;
        margin-block-end: var(--war-space-xs);
        color: var(--war-button-group-foreground, inherit);
        font-weight: var(--war-button-group-font-weight, var(--war-font-weight-semibold));
        overflow-wrap: anywhere;
      }
      [part='label'][data-hidden] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      [part='caption'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        color: var(--war-button-group-foreground, inherit);
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
      }
      [part='group'] {
        display: flex;
        flex-direction: row;
        align-items: center;
        inline-size: fit-content;
        max-inline-size: 100%;
        border-radius: var(--war-button-group-radius, var(--war-radius-md));
        background: var(--war-button-group-background, transparent);
        box-shadow: var(--war-button-group-shadow, var(--war-elevation-none));
        font-variant-numeric: var(--war-button-group-numeric, tabular-nums);
      }
      [part='group'][data-gap='none'] {
        --war-group-gap: 0;
      }
      [part='group'][data-gap='xs'] {
        --war-group-gap: var(--war-space-xs);
      }
      [part='group'][data-gap='sm'] {
        --war-group-gap: var(--war-space-sm);
      }
      [part='group'][data-gap='md'] {
        --war-group-gap: var(--war-space-md);
      }
      [part='group'][data-gap='lg'] {
        --war-group-gap: var(--war-space-lg);
      }
      [part='group']:not([data-attached]) ::slotted(war-button) {
        --war-button-radius: var(--war-button-group-radius, var(--war-radius-md));
      }
      :host([block]) [part='group'],
      :host([responsive]) [part='group'],
      :host([overflow='menu']) [part='group'] {
        inline-size: 100%;
      }
      [part='group'][data-axis='y'] {
        flex-direction: column;
        align-items: stretch;
        inline-size: fit-content;
      }
      :host([block]) [part='group'][data-axis='y'] {
        inline-size: 100%;
      }
      [part='group'][data-wrap] {
        flex-wrap: wrap;
      }
      [part='group'][data-equal]:not([data-axis='y']):not([data-wrap]) {
        display: grid;
        grid-auto-flow: column;
        grid-auto-columns: minmax(0, 1fr);
      }
      [part='group']:not([data-attached]) {
        gap: var(--war-button-group-gap, var(--war-group-gap));
      }
      [part='group'][data-block]:not([data-axis='y']) ::slotted(war-button) {
        flex: 1 1 auto;
        min-inline-size: 0;
      }
      [part='group'][data-label-overflow='wrap'] ::slotted(war-button) {
        --war-button-label-min-size: 0;
        --war-button-label-white-space: normal;
        min-inline-size: 0;
        overflow-wrap: anywhere;
      }
      ::slotted(war-button[data-war-group-badge-corner]) {
        position: relative;
      }
      ::slotted(war-button[repeat]) {
        touch-action: manipulation;
        user-select: none;
      }
      ::slotted([data-war-group-error]) {
        --war-button-border: var(--war-color-danger);
      }
      [part='group'][data-truncate] ::slotted(war-button) {
        --war-button-label-min-size: 0;
        --war-button-label-overflow: hidden;
        --war-button-label-text-overflow: ellipsis;
        --war-button-label-white-space: nowrap;
        min-inline-size: 0;
      }
      /* Selection: filled selected buttons, surface unselected ones. */
      [part='group'][data-select]:not([data-indicator='none']) ::slotted(war-button[data-war-group-pressed]:not([data-war-group-selected]):not([data-war-group-mixed])) {
        --war-button-background: var(--war-color-surface);
        --war-button-foreground: var(--war-group-stroke);
      }
      [part='group'][data-select]:not([data-indicator='none']) ::slotted([data-war-group-mixed]) {
        --war-button-background: var(--war-color-primary-container);
        --war-button-foreground: var(--war-color-on-primary-container);
      }
      :host([toolbar]) [part='group'] {
        gap: var(--war-button-group-gap, var(--war-space-xs));
      }
      :host([data-toolbar-state='collapsed']) [part='group'] ::slotted(war-button[data-war-group-toolbar-hidden]) {
        display: none !important;
      }
      [part='group'][data-select]:not([data-indicator='none']) ::slotted([data-war-group-selected]) {
        --war-button-background: var(--war-button-group-selected-background, var(--war-group-fill));
        --war-button-foreground: var(--war-button-group-selected-foreground, var(--war-group-text));
      }
      [part='group'][data-slider] {
        position: relative;
        isolation: isolate;
      }
      [part='group'][data-slider] ::slotted([data-war-group-selected]) {
        --war-button-background: transparent;
        --war-button-foreground: var(--war-button-group-selected-foreground, var(--war-group-text));
        --war-button-border: transparent;
      }
      [part='indicator'] {
        position: absolute;
        z-index: -1;
        left: 0;
        top: 0;
        inline-size: var(--war-indicator-w, 0);
        block-size: var(--war-indicator-h, 0);
        transform: translate(var(--war-indicator-x, 0), var(--war-indicator-y, 0));
        border-radius: var(--war-button-group-radius, var(--war-radius-md));
        background: var(--war-button-group-selected-background, var(--war-group-fill));
      }
      :host([data-war-theme='high-contrast']) [part='indicator'],
      :host([data-region-theme='high-contrast']) [part='indicator'] {
        border: var(--war-button-group-border-width, 2px) solid var(--war-color-border);
      }
      :host([data-war-theme='high-contrast']) [part='group'][data-select] ::slotted([data-war-group-selected]),
      :host([data-region-theme='high-contrast']) [part='group'][data-select] ::slotted([data-war-group-selected]) {
        background-image: repeating-linear-gradient(
          135deg,
          transparent 0 0.25rem,
          color-mix(in srgb, var(--war-group-text) 20%, transparent) 0.25rem 0.375rem
        );
        outline: var(--war-button-group-border-width, 2px) solid var(--war-color-focus-ring);
        outline-offset: -3px;
      }
      [part='indicator'][data-empty] {
        opacity: 0;
      }
      @media (prefers-reduced-motion: no-preference) {
        [part='indicator'] {
          transition:
            transform 200ms ease,
            inline-size 200ms ease,
            block-size 200ms ease;
        }
      }
      :host([motion='full']) [part='indicator'] {
        transition:
          transform 200ms ease,
          inline-size 200ms ease,
          block-size 200ms ease;
      }
      :host([motion='reduce']) *,
      :host([motion='reduce']) [part='indicator'] {
        transition: none !important;
        animation: none !important;
      }
      [part='reason'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
      }
      [part='reason'][hidden],
      [part='undo'][data-empty],
      [part='empty'][hidden] {
        display: none;
      }
      [part='tooltip'] {
        position: absolute;
        z-index: 3;
        inline-size: max-content;
        max-inline-size: min(20rem, 90vw);
        padding: var(--war-space-xs) var(--war-space-sm);
        border-radius: var(--war-radius-sm, var(--war-button-group-radius, var(--war-radius-md)));
        background: var(--war-button-group-tooltip-background, var(--war-color-on-surface, CanvasText));
        color: var(--war-button-group-tooltip-foreground, var(--war-color-surface, Canvas));
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
        pointer-events: auto;
        transform: translate(-50%, calc(-100% - var(--war-space-xs)));
      }
      [part='tooltip'][hidden] {
        display: none;
      }
      [part='confirm'],
      [part='undo'],
      [part='empty'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-sm);
        margin-block-start: var(--war-space-xs);
        padding: var(--war-button-group-padding-block, var(--war-space-xs)) var(--war-button-group-padding-inline, var(--war-space-sm));
        border: var(--war-button-group-border-width, var(--war-border-width)) solid var(--war-button-group-border, var(--war-color-border));
        border-radius: var(--war-button-group-radius, var(--war-radius-md));
        background: var(--war-button-group-surface, var(--war-color-surface));
        color: var(--war-button-group-foreground, inherit);
        overflow-wrap: anywhere;
      }
      [part='empty'] {
        border-style: dashed;
        font-size: var(--war-font-size-sm);
      }
      [part='confirm'][data-mode='popover'] {
        position: absolute;
        z-index: 2;
        inset-inline-start: 0;
        box-shadow: var(--war-button-group-floating-shadow, var(--war-button-group-shadow, var(--war-elevation-md)));
      }
      .confirm-action {
        min-block-size: var(--war-button-group-control-size, var(--war-control-block-size));
        padding-inline: var(--war-button-group-padding-inline, var(--war-space-sm));
        border: var(--war-button-group-border-width, var(--war-border-width)) solid var(--war-button-group-border, var(--war-color-border));
        border-radius: var(--war-button-group-radius, var(--war-radius-md));
        background: var(--war-button-group-surface, var(--war-color-surface));
        color: inherit;
        font: inherit;
        cursor: pointer;
      }
      .confirm-action[data-primary] {
        border-color: var(--war-color-danger);
        background: var(--war-color-danger);
        color: var(--war-color-on-danger);
      }
      .trigger:disabled {
        background: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='feedback'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
      }
      [part='feedback'][data-empty] {
        display: none;
      }
      [part='text-alternative'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
        overflow-wrap: anywhere;
      }
      [part='text-alternative'][data-sr-only],
      [part='live-region'] {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      :host(:state(disabled)),
      :host([data-state~='disabled']) {
        opacity: 0.85;
      }
      :host(:state(loading)) [part='group'],
      :host([data-state~='loading']) [part='group'] {
        cursor: progress;
      }
      :host(:state(hovered)) [part='group'],
      :host([data-state~='hovered']) [part='group'] {
        --war-button-group-hovered: 1;
      }
      :host(:state(selected)) [part='group'],
      :host([data-state~='selected']) [part='group'] {
        --war-button-group-selected: 1;
      }
      :host(:state(focused)) [part='group'],
      :host([data-state~='focused']) [part='group'] {
        --war-button-group-focused: 1;
      }
      :host(:state(empty)) [part='group'],
      :host([data-state~='empty']) [part='group'] {
        --war-button-group-empty: 1;
      }
      :host([data-palette-active]) [part='group'][data-select] ::slotted([data-war-group-selected]) {
        outline: var(--war-button-group-focus-ring-width, var(--war-focus-width)) solid var(--war-button-group-focus-ring-color, var(--war-color-focus-ring));
        outline-offset: 1px;
      }
      @media (forced-colors: active) {
        [part='group'][data-select] ::slotted([data-war-group-selected]) {
          --war-button-background: Highlight;
          --war-button-foreground: HighlightText;
          --war-button-border: Highlight;
          outline: var(--war-border-width) solid Highlight;
        }
        [part='indicator'] {
          background: Highlight;
          border: var(--war-border-width) solid Highlight;
        }
        ::slotted([data-war-group-error]) {
          outline: var(--war-border-width) dashed CanvasText;
        }
        [part='confirm'],
        [part='undo'],
        [part='panel'],
        [part='tooltip'],
        [part='empty'] {
          border: var(--war-border-width) solid CanvasText;
          background: Canvas;
          color: CanvasText;
        }
        .trigger:disabled,
        .item[aria-disabled='true'] {
          color: GrayText;
          border-color: GrayText;
        }
        :focus-visible {
          outline: var(--war-focus-ring-width, 2px) solid Highlight;
          outline-offset: var(--war-focus-ring-offset, 2px);
        }
      }
      :host([forced-colors]) [part='group'][data-select] ::slotted([data-war-group-selected]) {
        --war-button-background: Highlight;
        --war-button-foreground: HighlightText;
        --war-button-border: Highlight;
        outline: var(--war-border-width) solid Highlight;
      }
      :host([forced-colors]) [part='indicator'] {
        background: Highlight;
        border: var(--war-border-width) solid Highlight;
      }
      :host([forced-colors]) ::slotted([data-war-group-error]) {
        outline: var(--war-border-width) dashed CanvasText;
      }
      :host([forced-colors]) [part='confirm'],
      :host([forced-colors]) [part='undo'],
      :host([forced-colors]) [part='panel'],
      :host([forced-colors]) [part='tooltip'],
      :host([forced-colors]) [part='empty'] {
        border: var(--war-border-width) solid CanvasText;
        background: Canvas;
        color: CanvasText;
      }
      :host([forced-colors]) [part='group'] ::slotted([data-war-group-separator]),
      :host([forced-colors]) [part='group'] .trigger[data-separator] {
        border-color: CanvasText;
      }
      :host([forced-colors]) [part='group'] .trigger {
        background: ButtonFace;
        color: ButtonText;
        border-color: ButtonText;
      }
      :host([forced-colors]) .trigger:disabled,
      :host([forced-colors]) .item[aria-disabled='true'] {
        color: GrayText;
        border-color: GrayText;
      }
      :host([forced-colors]) :focus-visible {
        outline: var(--war-focus-ring-width, 2px) solid Highlight;
        outline-offset: var(--war-focus-ring-offset, 2px);
      }
      @media print {
        :host([floating]),
        [part='group'],
        [part='panel'],
        [part='confirm'][data-mode='popover'] {
          box-shadow: none;
          break-inside: avoid;
        }
      }
      ::slotted([data-war-group-overflowed]) {
        display: none !important;
      }

      /* Attached: outer corners only, borders shared. */
      [part='group'][data-attached][data-axis='x'] ::slotted(war-button),
      [part='group'][data-attached][data-axis='x'] .trigger {
        --war-button-radius: 0;
      }
      [part='group'][data-attached][data-axis='y'] ::slotted(war-button),
      [part='group'][data-attached][data-axis='y'] .trigger {
        --war-button-radius: 0;
      }
      [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='first']),
      [part='group'][data-attached][data-axis='x'] .trigger[data-position='first'] {
        --war-button-radius: var(--war-button-group-radius, var(--war-radius-md)) 0 0 var(--war-button-group-radius, var(--war-radius-md));
      }
      [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='last']),
      [part='group'][data-attached][data-axis='x'] .trigger[data-position='last'] {
        --war-button-radius: 0 var(--war-button-group-radius, var(--war-radius-md)) var(--war-button-group-radius, var(--war-radius-md)) 0;
      }
      :host(:dir(rtl)) [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='first']),
      :host(:dir(rtl)) [part='group'][data-attached][data-axis='x'] .trigger[data-position='first'],
      [part='group'][dir='rtl'][data-attached][data-axis='x'] ::slotted([data-war-group-position='first']),
      [part='group'][dir='rtl'][data-attached][data-axis='x'] .trigger[data-position='first'] {
        --war-button-radius: 0 var(--war-button-group-radius, var(--war-radius-md)) var(--war-button-group-radius, var(--war-radius-md)) 0;
      }
      :host(:dir(rtl)) [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='last']),
      :host(:dir(rtl)) [part='group'][data-attached][data-axis='x'] .trigger[data-position='last'],
      [part='group'][dir='rtl'][data-attached][data-axis='x'] ::slotted([data-war-group-position='last']),
      [part='group'][dir='rtl'][data-attached][data-axis='x'] .trigger[data-position='last'] {
        --war-button-radius: var(--war-button-group-radius, var(--war-radius-md)) 0 0 var(--war-button-group-radius, var(--war-radius-md));
      }
      [dir='rtl'] ::slotted([data-war-mirror]),
      [dir='rtl'] [data-war-mirror] {
        transform: scaleX(-1);
      }
      [data-bidi='isolate'] {
        unicode-bidi: isolate;
      }
      [data-bidi='plaintext'] {
        unicode-bidi: plaintext;
      }
      ::slotted(war-button[data-war-group-bidi='isolate']) {
        unicode-bidi: isolate;
      }
      ::slotted(war-button[data-war-group-bidi='plaintext']) {
        unicode-bidi: plaintext;
      }
      [part='empty'] {
        padding-inline: var(--war-space-sm);
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface);
        opacity: 0.75;
      }
      [part='empty'][hidden] {
        display: none;
      }
      :host([writing-mode='vertical-rl']) .wrap,
      :host([writing-mode='vertical-rl']) [part='group'] {
        writing-mode: vertical-rl;
        text-orientation: mixed;
      }
      :host([writing-mode='vertical-lr']) .wrap,
      :host([writing-mode='vertical-lr']) [part='group'] {
        writing-mode: vertical-lr;
        text-orientation: mixed;
      }
      :host([writing-mode='vertical-rl']) [part='label'],
      :host([writing-mode='vertical-lr']) [part='label'],
      :host([writing-mode='vertical-rl']) [part='caption'],
      :host([writing-mode='vertical-lr']) [part='caption'] {
        overflow: visible;
      }
      :host([writing-mode='vertical-rl']) [part='group'] ::slotted(war-button),
      :host([writing-mode='vertical-lr']) [part='group'] ::slotted(war-button) {
        --war-button-label-overflow: visible;
        --war-button-label-white-space: normal;
      }
      [part='group'][data-attached][data-axis='y'] ::slotted([data-war-group-position='first']),
      [part='group'][data-attached][data-axis='y'] .trigger[data-position='first'] {
        --war-button-radius: var(--war-button-group-radius, var(--war-radius-md)) var(--war-button-group-radius, var(--war-radius-md)) 0 0;
      }
      [part='group'][data-attached][data-axis='y'] ::slotted([data-war-group-position='last']),
      [part='group'][data-attached][data-axis='y'] .trigger[data-position='last'] {
        --war-button-radius: 0 0 var(--war-button-group-radius, var(--war-radius-md)) var(--war-button-group-radius, var(--war-radius-md));
      }
      [part='group'][data-attached] ::slotted([data-war-group-position='only']),
      [part='group'][data-attached] .trigger[data-position='only'] {
        --war-button-radius: var(--war-button-group-radius, var(--war-radius-md));
      }
      [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='middle']),
      [part='group'][data-attached][data-axis='x'] ::slotted([data-war-group-position='last']),
      [part='group'][data-attached][data-axis='x'] .trigger[data-position='middle'],
      [part='group'][data-attached][data-axis='x'] .trigger[data-position='last'] {
        margin-inline-start: calc(var(--war-button-group-border-width, var(--war-border-width)) * -1);
      }
      [part='group'][data-attached][data-axis='y'] ::slotted([data-war-group-position='middle']),
      [part='group'][data-attached][data-axis='y'] ::slotted([data-war-group-position='last']),
      [part='group'][data-attached][data-axis='y'] .trigger[data-position='middle'],
      [part='group'][data-attached][data-axis='y'] .trigger[data-position='last'] {
        margin-block-start: calc(var(--war-button-group-border-width, var(--war-border-width)) * -1);
      }
      /* Hover and focus stay on top of the shared border. */
      [part='group'] ::slotted(war-button:hover),
      [part='group'] ::slotted(war-button:focus-within),
      .trigger:hover,
      .trigger:focus-visible {
        position: relative;
        z-index: 1;
      }
      .trigger:focus-visible,
      .item:focus-visible,
      .confirm-action:focus-visible {
        outline: var(--war-button-group-focus-ring-width, var(--war-focus-ring-width, var(--war-focus-width))) solid
          var(--war-button-group-focus-ring-color, var(--war-focus-ring-color, var(--war-color-focus-ring)));
        outline-offset: var(--war-focus-ring-offset, 2px);
      }

      /* Decorative separators. */
      [part='separator'] {
        flex: none;
        align-self: stretch;
        inline-size: var(--war-button-group-border-width, var(--war-border-width));
        background: var(--war-button-group-separator, var(--war-color-border));
      }
      [part='group'][data-axis='y'] [part='separator'] {
        inline-size: auto;
        block-size: var(--war-button-group-border-width, var(--war-border-width));
      }
      [part='group'][data-axis='x'] ::slotted([data-war-group-separator]),
      [part='group'][data-axis='x'] .trigger[data-separator] {
        border-inline-start: var(--war-button-group-border-width, var(--war-border-width)) solid
          var(--war-button-group-separator, var(--war-color-border));
      }
      [part='group'][data-axis='y'] ::slotted([data-war-group-separator]),
      [part='group'][data-axis='y'] .trigger[data-separator] {
        border-block-start: var(--war-button-group-border-width, var(--war-border-width)) solid
          var(--war-button-group-separator, var(--war-color-border));
      }
      @media (forced-colors: active) {
        [part='group'] ::slotted([data-war-group-separator]),
        [part='group'] .trigger[data-separator] {
          border-color: CanvasText;
        }
        [part='separator'] {
          background: CanvasText;
        }
        [part='group'] .trigger {
          border-color: ButtonText;
        }
      }

      .trigger {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-space-xs);
        min-block-size: var(--war-button-group-control-size, var(--war-control-block-size));
        min-inline-size: var(--war-button-group-control-size, var(--war-control-block-size));
        padding-inline: var(--war-space-xs);
        border: var(--war-button-group-border-width, var(--war-border-width)) solid var(--war-group-stroke);
        border-radius: var(--war-button-radius, var(--war-button-group-radius, var(--war-radius-md)));
        background: var(--war-group-fill);
        color: var(--war-group-text);
        font: inherit;
        cursor: pointer;
      }
      .trigger[data-idle] {
        position: absolute;
        visibility: hidden;
        pointer-events: none;
      }
      .trigger svg {
        flex-shrink: 0;
        inline-size: 1em;
        block-size: 1em;
        fill: none;
        stroke: currentColor;
        stroke-width: 2;
      }
      :host([size='sm']) .trigger {
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) .trigger {
        font-size: var(--war-font-size-lg);
      }
      :host([variant='secondary']) {
        --war-group-fill: var(--war-color-secondary);
        --war-group-text: var(--war-color-on-secondary);
        --war-group-stroke: var(--war-color-secondary);
      }
      :host([variant='danger']) {
        --war-group-fill: var(--war-color-danger);
        --war-group-text: var(--war-color-on-danger);
        --war-group-stroke: var(--war-color-danger);
      }
      :host([variant='tertiary']),
      :host([variant='ghost']),
      :host([variant='link']) {
        --war-group-fill: var(--war-color-surface);
        --war-group-text: var(--war-color-primary);
      }
      :host([variant='ghost']),
      :host([variant='link']) {
        --war-group-stroke: var(--war-color-surface);
      }
      ${toneStyles('group')}

      [part='panel'] {
        position: absolute;
        z-index: 2;
        inset-block-start: calc(100% + var(--war-space-xs));
        inset-inline-end: 0;
        display: flex;
        flex-direction: column;
        min-inline-size: 10rem;
        max-inline-size: min(24rem, 90vw);
        padding: var(--war-space-xs);
        border: var(--war-button-group-border-width, var(--war-border-width)) solid var(--war-button-group-border, var(--war-color-border));
        border-radius: var(--war-button-group-radius, var(--war-radius-md));
        background: var(--war-button-group-surface, var(--war-color-surface));
        box-shadow: var(--war-button-group-floating-shadow, var(--war-button-group-shadow, var(--war-elevation-md)));
      }
      [part='panel'][hidden] {
        display: none;
      }
      [part='panel'][data-flip-block] {
        inset-block-start: auto;
        inset-block-end: calc(100% + var(--war-space-xs));
      }
      [part='panel'][data-flip-inline] {
        inset-inline-end: auto;
        inset-inline-start: 0;
      }
      .item {
        padding: var(--war-space-xs) var(--war-space-sm);
        border: 0;
        border-radius: var(--war-radius-sm, var(--war-button-group-radius, var(--war-radius-md)));
        background: transparent;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
      }
      .item:hover,
      .item:focus-visible {
        background: var(--war-color-primary-container);
        color: var(--war-color-on-primary-container);
      }
      .item[aria-disabled='true'] {
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      :host([data-no-animate]) [part='indicator'] {
        transition: none;
      }
      ::slotted([data-war-group-windowed]) {
        display: none !important;
      }
      :host([data-compact]) [part='caption'] {
        display: none;
      }
      [part='summary'],
      [part='state-message'],
      [part='feature-placeholder'] {
        display: block;
        margin-block-start: var(--war-space-xs);
        font-size: var(--war-font-size-sm);
        color: var(--war-color-on-surface);
      }
      [part='error'] {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--war-space-sm);
        margin-block-start: var(--war-space-xs);
        padding: var(--war-space-xs) var(--war-space-sm);
        border: var(--war-border-width) solid var(--war-color-danger);
        border-radius: var(--war-radius-md);
        background: var(--war-color-surface);
        font-size: var(--war-font-size-sm);
      }
    `,
  ];

  declare orientation: 'horizontal' | 'vertical';
  declare attached: boolean;
  declare gap: 'none' | 'xs' | 'sm' | 'md' | 'lg' | undefined;
  declare block: boolean;
  declare equalWidth: boolean;
  declare size: 'sm' | 'md' | 'lg' | undefined;
  // prettier-ignore
  declare variant: 'primary' | 'secondary' | 'tertiary' | 'danger' | 'ghost' | 'link' | undefined;
  // prettier-ignore
  declare tone: 'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info' | undefined;
  declare appearance: 'filled' | 'outlined' | 'soft' | undefined;
  declare responsive: 'none' | 'wrap' | 'stack';
  declare breakpoint: number;
  declare overflow: 'none' | 'menu';
  declare separator: 'none' | 'all' | 'sections';
  declare iconOnly: boolean;
  declare label: string;
  declare hideLabel: boolean;
  declare sticky: 'none' | 'top' | 'bottom';
  declare stickyOffset: number;
  declare floating: boolean;
  declare mode: 'action' | 'single' | 'multiple';
  declare value: unknown;
  declare values: unknown[] | undefined;
  declare defaultValue: unknown;
  declare defaultValues: unknown[] | undefined;
  declare controlled: boolean;
  declare required: boolean;
  declare min: number;
  declare max: number;
  declare indicator: 'fill' | 'check' | 'slider' | 'none';
  declare clearable: boolean;
  declare name: string;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare disabledReason: string | undefined;
  declare loading: boolean;
  declare tooltipDelay: number;
  declare badgeMax: number;
  declare badgePosition: 'end' | 'top-end' | 'top-start';
  declare labelOverflow: 'none' | 'ellipsis' | 'wrap';
  declare confirmMode: 'inline' | 'popover';
  declare actionTimeout: number;
  declare repeatDelay: number;
  declare repeatInterval: number;
  declare undoDuration: number;
  // prettier-ignore
  declare actionHandler: ((detail: { value: unknown; index: number; button: HTMLElement; signal: AbortSignal }) => unknown) | undefined;
  declare private tip: { text: string; x: number; y: number } | null;
  // prettier-ignore
  declare private confirming: { button: HTMLElement; message: string; accept: string } | null;
  declare private undoing: { button: HTMLElement; message: string } | null;
  declare private selected: unknown[];
  declare private feedback: string;
  declare menuLabel: string | undefined;
  declare overflowLabel: string | undefined;
  declare locale: string | undefined;
  declare numberingSystem: string | undefined;
  declare calendar: string | undefined;
  declare timeZone: string | undefined;
  declare currency: string | undefined;
  declare unit: string | undefined;
  declare unitSystem: 'metric' | 'imperial' | undefined;
  declare bidi: 'isolate' | 'plaintext' | 'none';
  declare isolate: boolean;
  declare abbreviate: number | undefined;
  declare pseudoLocale: boolean;
  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';
  declare lineHeight: string | undefined;
  declare numberFormat: Intl.NumberFormatOptions | undefined;
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;
  declare collator: Intl.CollatorOptions | undefined;
  declare messages: Record<string, unknown> | undefined;
  declare private openMenu: WarButtonGroupMenu | null;
  declare private overflowed: ReadonlySet<Element>;
  declare private narrow: boolean;
  declare private contentVersion: number;
  declare pattern: 'none' | 'format' | 'segmented' | 'pager' | 'range';
  declare mixedValues: unknown[] | undefined;
  declare page: number;
  declare totalPages: number;
  declare siblingCount: number;
  declare rangeStart: string | undefined;
  declare rangeEnd: string | undefined;
  // prettier-ignore
  declare splitMenu: boolean | readonly { value: unknown; label: string; disabled?: boolean; shortcut?: string; data?: unknown }[];
  declare splitRemember: boolean;
  declare roving: boolean;
  declare rovingWrap: boolean;
  declare shortcuts: boolean | Readonly<Record<string, string>>;
  // prettier-ignore
  declare options: readonly { value: unknown; label?: string; disabled?: boolean; softDisabled?: boolean; pressed?: boolean; mixed?: boolean; tooltip?: string; badge?: string; badgeLabel?: string; shortcut?: string; href?: string; target?: string; priority?: number; section?: boolean; ariaCurrent?: string; data?: unknown; [key: string]: unknown }[] | undefined;
  // prettier-ignore
  declare optionFields: { value?: string; label?: string; disabled?: string; softDisabled?: string; pressed?: string; mixed?: string; tooltip?: string; badge?: string; badgeLabel?: string; shortcut?: string; href?: string; target?: string; priority?: string; section?: string; ariaCurrent?: string; data?: string } | undefined;
  declare persistKey: string | undefined;
  declare persistStorage: 'local' | 'session' | 'none';
  declare toolbar: boolean;
  declare toolbarPriority: number;
  // prettier-ignore
  declare toolbarRules: readonly { id?: string; priority: number; minWidth?: number; maxWidth?: number; collapse?: 'overflow' | 'compact' | 'hide' }[] | undefined;
  declare interaction: boolean;
  declare private splitRemembered: WarButtonGroupSplitItem | null;
  declare private toolbarState: WarButtonGroupToolbarState;
  declare private rangeInvalid: boolean;
  declare announceLevel: 'off' | 'minimal' | 'normal' | 'verbose';
  declare textAlternative: 'hidden' | 'sr-only' | 'visible';
  declare showOnFocus: boolean;
  declare motion: 'auto' | 'reduce' | 'full';
  declare touchTargets: boolean;
  declare forcedColors: boolean;
  declare pointerDisabled: boolean;
  declare private liveMessage: string;
  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast' | undefined;
  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;
  // prettier-ignore
  declare palette: 'blues' | 'orange-blue' | 'okabe-ito' | 'brand' | 'sequential' | 'diverging' | 'categorical' | 'accessible' | undefined;
  declare customPalette: readonly string[] | undefined;
  declare fontScale: number;
  declare tokens: Readonly<Record<string, string>> | undefined;
  // prettier-ignore
  declare brand: { color: string; radius?: string; font?: string; scheme?: 'light' | 'dark'; borderWidth?: string } | undefined;
  declare nonce: string;
  declare renderBudget: number;
  declare maxPoints: number;
  declare sampling: 'window' | 'sample' | 'cap' | 'compact';
  declare windowing: boolean;
  declare windowOffset: number;
  declare animated: boolean;
  declare lazyParts: boolean;
  declare sharedObservers: boolean;
  declare lazy: boolean;
  declare emptyMessage: string;
  declare partial: boolean;
  declare partialContent: string;
  declare invalid: boolean;
  declare invalidContent: string;
  declare resizeMode: 'none' | 'observe' | 'adapt';
  declare minSize: number;
  declare fixedLocale: string | undefined;
  // prettier-ignore
  declare clock: { now(): number; setTimeout(callback: () => void, delay: number): unknown; clearTimeout(handle: unknown): void } | undefined;
  declare focusReturn: HTMLElement | null;
  declare buttonFormatter:
    | ((button: HTMLElement, text: string) => string)
    | undefined;
  declare private compact: boolean;
  declare private partsReady: boolean;
  declare private errorInfo: WarButtonGroupErrorState | undefined;
  declare private loadingFeature: string | null;

  private static readonly instances = new Set<WarButtonGroup>();
  private readonly localize = new LocalizeController(this, buttonGroupMessages);
  private catalog: Readonly<Record<string, Message>> = {};
  private loadedFor: string | undefined;
  private announcedLocale: string | undefined;
  private readonly originalText = new WeakMap<HTMLElement, string>();
  private readonly originalLabelAttr = new WeakMap<HTMLElement, string>();
  private readonly internals =
    typeof this.attachInternals === 'function' ? this.attachInternals() : undefined;
  private defaultsApplied = false;
  private disabledByForm = false;
  private stateHovered = false;
  private stateFocused = false;
  private themeApplied = false;
  private regionThemeApplied = false;
  private appliedHostVars = new Set<string>();
  private paletteButtons = new Set<HTMLElement>();
  private cspShadowDisposer: (() => void) | undefined;
  private cspLightDisposer: (() => void) | undefined;
  private indicatorVars: { x: string; y: string; w: string; h: string } | null = null;
  private feedbackTimer: unknown;
  private readonly applied: AppliedAttributes = new WeakMap();
  private known = new Set<HTMLElement>();
  private initial: unknown[] = [];
  private closeDisposer: (() => void) | undefined;
  private focusOnOpen: 'first' | 'last' | false = false;
  private tipTimer: unknown;
  private tipButton: HTMLElement | undefined;
  private readonly pending = new Map<
    HTMLElement,
    { controller: AbortController; timer: unknown }
  >();
  private confirmed: HTMLElement | undefined;
  private confirmDisposer: (() => void) | undefined;
  private focusConfirm = false;
  private undoTimer: unknown;
  private repeating:
    | { button: HTMLElement; count: number; timer: unknown; stop: () => void }
    | undefined;
  private ticking = false;
  private suppress: HTMLElement | undefined;
  private readonly warned = new WeakSet<HTMLElement>();
  private observer: MutationObserver | undefined;
  private readonly optionData = new WeakMap<HTMLElement, unknown>();
  private mutatingOptions = false;
  private modeExplicit = false;
  private persistedLoaded = false;
  private rovingIndex = 0;
  private typeaheadQuery = '';
  private typeaheadTimer: ReturnType<typeof setTimeout> | undefined;
  private splitPrimaryOriginal: { value: unknown; label: string } | undefined;
  private hostObserver: MutationObserver | undefined;
  private announcementQueue: string[] = [];
  private announcementTimer: ReturnType<typeof setTimeout> | undefined;
  private baselineSnapshot: ButtonGroupA11ySnapshot | undefined;
  private lastTrackedButtons: HTMLElement[] = [];
  private lastFocusedButton: HTMLElement | undefined;
  private renderStart = 0;
  private renderCount = 0;
  private lastRenderMs = 0;
  private maxRenderMs = 0;
  private totalRenderMs = 0;
  private overBudgetCount = 0;
  private layoutReadCount = 0;
  private isPaused = false;
  private pendingWhilePaused = false;
  private readonly pausedKeys = new Set<PropertyKey>();
  private lastObservedSize: { width: number; height: number } | undefined;
  private resizeUnsub: (() => void) | undefined;
  private visibilityUnsub: (() => void) | undefined;
  private readonly eventsRing = new ButtonGroupRingLog<WarButtonGroupLogEntry>(
    BUTTON_GROUP_EVENT_LOG_LIMIT,
  );
  private readonly warningsRing = new ButtonGroupRingLog<string>(
    BUTTON_GROUP_EVENT_LOG_LIMIT,
  );
  private readonly features = new Map<
    string,
    {
      loader: () => Promise<unknown>;
      state: 'idle' | 'loading' | 'ready' | 'failed';
      loads: number;
      pending?: Promise<boolean>;
      result?: unknown;
    }
  >();
  private readonly lastGoodLabels = new WeakMap<HTMLElement, string>();

  constructor() {
    super();
    this.orientation = 'horizontal';
    this.attached = true;
    this.block = false;
    this.equalWidth = false;
    this.responsive = 'none';
    this.breakpoint = 480;
    this.overflow = 'none';
    this.separator = 'none';
    this.iconOnly = false;
    this.label = '';
    this.hideLabel = false;
    this.sticky = 'none';
    this.stickyOffset = 0;
    this.floating = false;
    this.mode = 'action';
    this.controlled = false;
    this.required = false;
    this.min = 0;
    this.max = 0;
    this.indicator = 'fill';
    this.clearable = false;
    this.name = '';
    this.disabled = false;
    this.readOnly = false;
    this.loading = false;
    this.tooltipDelay = 500;
    this.badgeMax = 99;
    this.badgePosition = 'end';
    this.labelOverflow = 'none';
    this.confirmMode = 'inline';
    this.actionTimeout = 0;
    this.repeatDelay = 500;
    this.repeatInterval = 100;
    this.undoDuration = 5000;
    this.tip = null;
    this.confirming = null;
    this.undoing = null;
    this.selected = [];
    this.feedback = '';
    this.openMenu = null;
    this.overflowed = new Set();
    this.narrow = false;
    this.contentVersion = 0;
    this.pattern = 'none';
    this.page = 1;
    this.totalPages = 1;
    this.siblingCount = 1;
    this.splitMenu = false;
    this.splitRemember = true;
    this.roving = false;
    this.rovingWrap = true;
    this.shortcuts = false;
    this.persistStorage = 'local';
    this.toolbar = false;
    this.toolbarPriority = 0;
    this.interaction = false;
    this.splitRemembered = null;
    this.toolbarState = 'expanded';
    this.rangeInvalid = false;
    this.announceLevel = 'normal';
    this.textAlternative = 'hidden';
    this.showOnFocus = true;
    this.motion = 'auto';
    this.touchTargets = false;
    this.forcedColors = false;
    this.pointerDisabled = false;
    this.liveMessage = '';
    this.fontScale = 1;
    this.nonce = '';
    this.bidi = 'isolate';
    this.isolate = true;
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.renderBudget = DEFAULT_BUTTON_GROUP_RENDER_BUDGET_MS;
    this.maxPoints = 0;
    this.sampling = 'window';
    this.windowing = false;
    this.windowOffset = 0;
    this.animated = true;
    this.lazyParts = false;
    this.sharedObservers = true;
    this.lazy = true;
    this.emptyMessage = '';
    this.partial = false;
    this.partialContent = '';
    this.invalid = false;
    this.invalidContent = '';
    this.resizeMode = 'observe';
    this.minSize = 0;
    this.focusReturn = null;
    this.compact = false;
    this.partsReady = true;
    this.loadingFeature = null;
  }

  /** @private */
  get emptyContent(): string {
    return this.emptyMessage;
  }

  set emptyContent(value: string) {
    this.emptyMessage = value;
  }

  /**
   * Replaces or adds the built-in texts of every `war-button-group` for a
   * language. Invalid templates are skipped and returned by key.
   */
  static setMessages(
    locale: string,
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const rejected = buttonGroupMessages.register(locale, catalog);
    for (const group of WarButtonGroup.instances) group.requestUpdate();
    return rejected;
  }

  /** Adds message overrides to this button group only. */
  setMessages(catalog: Readonly<Record<string, unknown>>): void {
    this.messages = { ...this.messages, ...catalog };
  }

  private get ownLocale(): string | undefined {
    return validBcp47(this.locale);
  }

  /** The active BCP 47 locale (`fixedLocale`, else `locale`, else host/document `lang`). */
  get effectiveLocale(): string {
    return this.fixedLocale?.trim() || this.ownLocale || this.localize.locale || 'en';
  }

  /** Active writing direction (`dir` attribute, `dir="auto"`, `locale`, or inherited). */
  get resolvedDirection(): 'ltr' | 'rtl' {
    const explicit = this.getAttribute('dir')?.trim().toLowerCase();
    if (explicit === 'ltr' || explicit === 'rtl') return explicit;
    if (explicit === 'auto') {
      const sample =
        this.label ||
        this.visibleButtons()
          .map((button) => this.text(button))
          .find(Boolean) ||
        '';
      const detected = detectDirection(sample);
      if (detected) return detected;
    }
    const own = this.ownLocale;
    return own ? resolveDirection(own) : this.direction;
  }

  /** First day of the week (`0` = Sunday, `1` = Monday, `6` = Saturday) for the active locale. */
  get weekStart(): number {
    return weekStartForLocale(this.effectiveLocale);
  }

  /** Selected values formatted with the active locale, date, currency or unit settings. */
  get formattedSelected(): string[] {
    if (this.mode === 'action') return [];
    const picked = this.current();
    return picked.map((value) => {
      const button = this.selectables().find((item) =>
        sameValue(this.buttonValue(item), value),
      );
      if (button) {
        const formatted = this.formatButtonContent(button);
        if (formatted !== undefined) return formatted;
      }
      if (typeof value === 'number') {
        return this.formatQuantity(value);
      }
      if (value instanceof Date) {
        return this.formatDate(value) ?? '';
      }
      if (typeof value === 'string') {
        const parsed = normalizeNumericInput(value);
        if (parsed !== undefined && (this.currency || this.unit || this.numberFormat || this.numberingSystem)) {
          return this.formatQuantity(parsed);
        }
        if (this.calendar || this.dateFormat) {
          const d = this.formatDate(value);
          if (d !== undefined) return d;
        }
      }
      return serialize(value);
    });
  }

  /** Formats a catalog message key without pseudo-locale transformation. */
  private tRaw(key: string, values?: MessageValues): string {
    const own = Object.hasOwn(this.catalog, key) ? this.catalog[key] : undefined;
    return own === undefined
      ? buttonGroupMessages.format(key, this.effectiveLocale, values)
      : formatMessage(own, this.effectiveLocale, values);
  }

  /** Formats a catalog message key with optional pseudo-locale expansion. */
  private t(key: string, values?: MessageValues): string {
    const raw = this.tRaw(key, values);
    return this.pseudoLocale ? toPseudoLocale(raw) : raw;
  }

  /** Formats a built-in or overridden message key in the active locale. */
  formatMessage(key: string, values?: Record<string, string | number>): string {
    return this.t(key, values);
  }

  /** Formats a catalog key or an explicit ICU/plural template with validation. */
  messageFormat(
    templateOrKey: string | Record<string, unknown>,
    values: Record<string, string | number> = {},
  ): string {
    if (typeof templateOrKey === 'string') {
      if (
        Object.hasOwn(this.catalog, templateOrKey) ||
        buttonGroupMessages.has(templateOrKey, this.effectiveLocale) ||
        buttonGroupMessages.has(templateOrKey, 'en')
      ) {
        return this.t(templateOrKey, values);
      }
      const out = formatValidatedMessage(
        templateOrKey,
        this.effectiveLocale,
        values,
      );
      return this.pseudoLocale ? toPseudoLocale(out) : out;
    }
    const out = formatValidatedMessage(
      templateOrKey,
      this.effectiveLocale,
      values,
    );
    return this.pseudoLocale ? toPseudoLocale(out) : out;
  }

  /** Returns the CLDR plural category for `count` in the active locale. */
  pluralRules(
    count: number,
    options?: Intl.PluralRulesOptions,
  ): Intl.LDMLPluralRule {
    return pluralCategoryFor(count, this.effectiveLocale, options);
  }

  /** Formats a numeric value using the group's `locale`, `numberFormat`, and `numberingSystem`. */
  formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return formatButtonGroupNumber(value, {
      locale: this.effectiveLocale,
      numberFormat: options ?? this.numberFormat,
      numberingSystem: this.numberingSystem,
    });
  }

  /** Formats a date or timestamp using the group's `locale`, `dateFormat`, `calendar`, and `timeZone`. */
  formatDate(
    value: Date | number | string | undefined,
    options?: Intl.DateTimeFormatOptions,
  ): string | undefined {
    return formatButtonGroupDate(value, {
      locale: this.effectiveLocale,
      dateFormat: options ?? this.dateFormat,
      calendar: this.calendar,
      timeZone: this.timeZone,
      numberingSystem: this.numberingSystem,
    });
  }

  /** Formats a numeric quantity as currency, measurement unit, or locale number. */
  formatQuantity(
    amount: number,
    overrides?: {
      currency?: string;
      unit?: string;
      unitSystem?: 'metric' | 'imperial';
      unitDisplay?: 'short' | 'long' | 'narrow';
      numberFormat?: Intl.NumberFormatOptions;
    },
  ): string {
    return formatButtonGroupQuantity(amount, {
      locale: this.effectiveLocale,
      currency: overrides?.currency ?? this.currency,
      unit: overrides?.unit ?? this.unit,
      unitSystem: overrides?.unitSystem ?? this.unitSystem,
      unitDisplay: overrides?.unitDisplay,
      numberingSystem: this.numberingSystem,
      numberFormat: overrides?.numberFormat ?? this.numberFormat,
    });
  }

  /** Sorts `war-button` children in DOM order using `Intl.Collator` for `locale`. */
  sortByLocale(
    locale?: string,
    options?: Intl.CollatorOptions,
  ): HTMLElement[] {
    const targetLocale = validBcp47(locale) ?? this.effectiveLocale;
    const buttons = this.buttons();
    const sorted = sortByLocale(
      buttons,
      (button) => this.text(button),
      targetLocale,
      { ...this.collator, ...options },
    );
    const tail = [...this.children].filter(
      (child) => !buttons.includes(child as HTMLElement),
    );
    this.replaceChildren(...sorted, ...tail);
    this.contentVersion++;
    this.requestUpdate();
    return sorted;
  }

  /** Which menu is open, if any. */
  get openedMenu(): WarButtonGroupMenu | null {
    return this.openMenu;
  }

  /** Buttons currently moved into the overflow menu. */
  get overflowedButtons(): readonly HTMLElement[] {
    return this.buttons().filter((button) => this.overflowed.has(button));
  }

  /** Opens a menu without moving focus. Returns false when canceled or unavailable. */
  showMenu(source: WarButtonGroupMenu): boolean {
    return this.toggleMenu(source, true);
  }

  /** Closes the open menu without moving focus. */
  hideMenu(): void {
    this.toggleMenu(null, false);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    WarButtonGroup.instances.add(this);
    this.disposables.add(() => WarButtonGroup.instances.delete(this));
    this.partsReady = !this.lazyParts;
    this.addEventListener('keydown', this.onPanelKey);
    this.disposables.add(() => this.removeEventListener('keydown', this.onPanelKey));
    this.addEventListener('keydown', this.onGroupKeyDown);
    this.disposables.add(() => this.removeEventListener('keydown', this.onGroupKeyDown));
    this.addEventListener('click', this.onClick);
    this.disposables.add(() => this.removeEventListener('click', this.onClick));
    this.disposables.add(() => this.activeClock.clearTimeout(this.feedbackTimer));
    this.syncObservers();
    this.disposables.add(() => this.releaseObservers());
    this.disposables.add(() => this.closeDisposer?.());
    this.addEventListener('click', this.onCapture, true);
    this.disposables.add(() => this.removeEventListener('click', this.onCapture, true));
    for (const name of ['pointerover', 'pointerout', 'focusin', 'focusout', 'pointerdown', 'keydown', 'keyup', 'contextmenu'] as const) {
      const handler = this.onInteraction;
      this.addEventListener(name, handler);
      this.disposables.add(() => this.removeEventListener(name, handler));
    }
    if (typeof MutationObserver === 'function') {
      this.observer = new MutationObserver(() => {
        if (!this.mutatingOptions) this.contentVersion++;
      });
      this.observer.observe(this, {
        attributes: true,
        subtree: true,
        attributeFilter: [
          'badge',
          'badge-label',
          'tooltip',
          'target',
          'href',
          'loading',
          'disabled',
          'soft-disabled',
          'value',
          'shortcut',
          'hidden',
          'data-date',
          'data-relative-date',
          'data-number',
          'data-amount',
          'data-percent',
          'data-currency',
          'data-unit',
        ],
      });
      this.disposables.add(() => this.observer?.disconnect());
      this.hostObserver = new MutationObserver(() => this.contentVersion++);
      this.hostObserver.observe(this, {
        attributes: true,
        attributeFilter: ['aria-label', 'aria-labelledby', 'aria-describedby', 'title', 'role'],
      });
      this.disposables.add(() => this.hostObserver?.disconnect());
      const docEl = this.ownerDocument.documentElement;
      if (docEl) {
        const themeObserver = new MutationObserver((records) => {
          if (records.every((record) => record.target === this)) return;
          this.syncTheme();
          this.requestUpdate();
        });
        themeObserver.observe(docEl, {
          attributes: true,
          subtree: true,
          attributeFilter: ['data-theme', 'data-war-theme', 'data-density', 'data-war-density'],
        });
        this.disposables.add(() => themeObserver.disconnect());
      }
    }
    const win = this.ownerDocument.defaultView;
    if (win) {
      const onViewport = (): void => {
        this.measure(this.getBoundingClientRect().width);
      };
      win.addEventListener('resize', onViewport);
      win.addEventListener('orientationchange', onViewport);
      win.visualViewport?.addEventListener('resize', onViewport);
      this.disposables.add(() => {
        win.removeEventListener('resize', onViewport);
        win.removeEventListener('orientationchange', onViewport);
        win.visualViewport?.removeEventListener('resize', onViewport);
      });
    }
    this.addEventListener('keydown', this.onGroupKey);
    this.disposables.add(() => this.removeEventListener('keydown', this.onGroupKey));
    const onEnter = (): void => {
      this.stateHovered = true;
      this.syncStates();
    };
    const onLeave = (): void => {
      this.stateHovered = false;
      this.syncStates();
    };
    this.addEventListener('pointerenter', onEnter);
    this.addEventListener('pointerleave', onLeave);
    this.disposables.add(() => {
      this.removeEventListener('pointerenter', onEnter);
      this.removeEventListener('pointerleave', onLeave);
    });
    const mql = this.ownerDocument.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
    if (mql && typeof mql.addEventListener === 'function') {
      const onScheme = (): void => {
        if (!this.theme || this.theme === 'auto') this.requestUpdate();
      };
      mql.addEventListener('change', onScheme);
      this.disposables.add(() => mql.removeEventListener('change', onScheme));
    }
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    if (!this.nonce) {
      const attrNonce = this.getAttribute('nonce');
      if (attrNonce) this.nonce = attrNonce;
    }
    this.disposables.add(() => {
      this.cspShadowDisposer?.();
      this.cspShadowDisposer = undefined;
      this.cspLightDisposer?.();
      this.cspLightDisposer = undefined;
    });
    this.disposables.add(() => this.stopAll());
  }

  /** Stops timers and pending work; late results of an unmounted group are ignored. */
  private stopAll(): void {
    this.activeClock.clearTimeout(this.feedbackTimer);
    this.activeClock.clearTimeout(this.tipTimer);
    this.activeClock.clearTimeout(this.undoTimer);
    clearTimeout(this.typeaheadTimer);
    clearTimeout(this.announcementTimer);
    this.confirmDisposer?.();
    this.confirmDisposer = undefined;
    this.repeating?.stop();
    for (const [button, work] of this.pending) {
      this.activeClock.clearTimeout(work.timer);
      work.controller.abort();
      button.removeAttribute('loading');
    }
    this.pending.clear();
  }

  override disconnectedCallback(): void {
    this.restoreFocusIfInside();
    super.disconnectedCallback();
    for (const button of this.known) this.release(button);
    this.known.clear();
    this.lastObservedSize = undefined;
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (warButtonGroupTestHooks.enabled) {
      this.eventsRing.push({
        type: `war-${name}`,
        detail,
        at: this.activeClock.now(),
      });
    }
    return super.emit(name, detail, options);
  }

  protected override shouldUpdate(changed: PropertyValues<this>): boolean {
    if (this.isPaused) {
      this.pendingWhilePaused = true;
      for (const key of changed.keys()) this.pausedKeys.add(key);
      return false;
    }
    return true;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.renderStart = this.activeClock.now();
    if (this.pausedKeys.size > 0) {
      const map = changed as Map<PropertyKey, unknown>;
      for (const key of this.pausedKeys) {
        if (!map.has(key)) map.set(key, undefined);
      }
      this.pausedKeys.clear();
    }
    if (changed.has('orientation')) {
      const raw = this.orientation;
      this.orientation = enumOr(this.orientation, ORIENTATIONS, 'horizontal');
      if (raw && raw !== this.orientation) {
        this.recordWarning(`invalid orientation "${String(raw)}" fell back to "horizontal"`);
      }
    }
    if (changed.has('mode')) {
      const raw = this.mode;
      this.mode = enumOr(this.mode, MODES, 'action');
      if (raw && raw !== this.mode) {
        this.recordWarning(`invalid mode "${String(raw)}" fell back to "action"`);
      }
    }
    if (changed.has('pattern')) {
      this.pattern = enumOr(this.pattern, PATTERNS, 'none');
    }
    if (changed.has('persistStorage')) {
      this.persistStorage = enumOr(this.persistStorage, PERSIST_STORAGES, 'local');
    }
    if (changed.has('page')) {
      this.page = clampPage(Number(this.page), this.totalPages);
    }
    if (changed.has('totalPages')) {
      this.totalPages =
        Number.isFinite(Number(this.totalPages)) && Number(this.totalPages) >= 0
          ? Math.floor(Number(this.totalPages))
          : 1;
      this.page = clampPage(this.page, this.totalPages);
    }
    if (changed.has('siblingCount')) {
      this.siblingCount = clamp(Number(this.siblingCount), 0, 5, 1);
    }
    if (changed.has('toolbarPriority')) {
      const p = Number(this.toolbarPriority);
      this.toolbarPriority = Number.isFinite(p) ? p : 0;
    }
    if (
      changed.has('mode') &&
      (changed.get('mode') !== undefined ||
        this.hasAttribute('mode') ||
        this.mode !== 'action')
    ) {
      this.modeExplicit = true;
    }
    if (changed.has('pattern') && !this.modeExplicit && !this.hasAttribute('mode')) {
      this.mode =
        this.pattern === 'format'
          ? 'multiple'
          : this.pattern === 'none'
            ? 'action'
            : 'single';
    }
    if (changed.has('indicator')) {
      this.indicator = enumOr(this.indicator, INDICATORS, 'fill');
    }
    if (changed.has('sampling')) {
      const raw = this.sampling;
      this.sampling = enumOr(this.sampling, BUTTON_GROUP_SAMPLING_METHODS, 'window');
      if (raw && raw !== this.sampling) {
        this.recordWarning(`invalid sampling "${String(raw)}" fell back to "window"`);
      }
    }
    if (changed.has('resizeMode')) {
      const raw = this.resizeMode;
      this.resizeMode = enumOr(this.resizeMode, BUTTON_GROUP_RESIZE_MODES, 'observe');
      if (raw && raw !== this.resizeMode) {
        this.recordWarning(`invalid resize-mode "${String(raw)}" fell back to "observe"`);
      }
    }
    if (changed.has('maxPoints')) {
      const n = Math.trunc(Number(this.maxPoints));
      this.maxPoints = Number.isFinite(n) && n > 0 ? n : 0;
    }
    if (changed.has('windowOffset')) {
      const n = Math.trunc(Number(this.windowOffset));
      this.windowOffset = Number.isFinite(n) && n > 0 ? n : 0;
    }
    if (changed.has('minSize')) {
      const n = Number(this.minSize);
      this.minSize = Number.isFinite(n) && n > 0 ? n : 0;
    }
    if (
      changed.has('options') ||
      changed.has('optionFields') ||
      changed.has('pattern') ||
      changed.has('page') ||
      changed.has('totalPages') ||
      changed.has('siblingCount') ||
      !this.defaultsApplied
    ) {
      this.syncManagedOptions();
    }
    if (!this.defaultsApplied) {
      this.defaultsApplied = true;
      const given = this.value !== undefined || this.values !== undefined;
      this.initial = given ? this.fromProps() : [];
      this.selected = given ? this.initial : this.defaultList();
      this.restorePersisted();
    } else if (changed.has('value') || changed.has('values') || changed.has('mode')) {
      this.selected = this.fromProps();
    } else if (changed.has('persistKey') || changed.has('persistStorage')) {
      this.persistedLoaded = false;
      this.restorePersisted();
    }
    if (this.pattern === 'pager' && changed.has('page') && this.totalPages > 0) {
      this.selected = [this.page];
      this.value = this.page;
    }
    if (
      this.pattern === 'range' &&
      (changed.has('rangeStart') || changed.has('rangeEnd') || changed.has('value') || changed.has('pattern'))
    ) {
      this.syncRangeValidity();
    }
    if (changed.has('gap')) this.gap = enumOr(this.gap, GAPS, undefined);
    if (changed.has('size')) this.size = enumOr(this.size, SIZES, undefined);
    if (changed.has('variant')) {
      this.variant = enumOr(this.variant, VARIANTS, undefined);
    }
    if (changed.has('tone')) this.tone = enumOr(this.tone, WAR_TONES, undefined);
    if (changed.has('appearance')) {
      this.appearance = enumOr(this.appearance, WAR_APPEARANCES, undefined);
    }
    if (changed.has('responsive')) {
      this.responsive = enumOr(this.responsive, RESPONSIVE, 'none');
      if (this.responsive === 'none') this.narrow = false;
      this.lastObservedSize = undefined;
    }
    if (changed.has('overflow')) {
      this.overflow = enumOr(this.overflow, OVERFLOWS, 'none');
    }
    if (changed.has('separator')) {
      this.separator = enumOr(this.separator, SEPARATORS, 'none');
    }
    if (changed.has('sticky')) this.sticky = enumOr(this.sticky, STICKY, 'none');
    if (changed.has('breakpoint')) {
      this.breakpoint = clamp(Number(this.breakpoint), 0, 10_000, 480);
    }
    if (changed.has('stickyOffset')) {
      this.stickyOffset = clamp(Number(this.stickyOffset), 0, 10_000, 0);
      if (!this.nonce) {
        this.style.setProperty(
          '--war-button-group-offset',
          `${this.stickyOffset}px`,
        );
      }
    }
    if (changed.has('badgePosition')) {
      this.badgePosition = enumOr(this.badgePosition, BADGE_POSITIONS, 'end');
    }
    if (changed.has('labelOverflow')) {
      this.labelOverflow = enumOr(this.labelOverflow, CONTENT_OVERFLOWS, 'none');
    }
    if (changed.has('confirmMode')) {
      this.confirmMode = enumOr(this.confirmMode, CONFIRM_MODES, 'inline');
    }
    if (changed.has('tooltipDelay')) this.tooltipDelay = clamp(Number(this.tooltipDelay), 0, 10_000, 500);
    if (changed.has('undoDuration')) this.undoDuration = clamp(Number(this.undoDuration), 500, 60_000, 5000);
    if (changed.has('actionTimeout')) this.actionTimeout = clamp(Number(this.actionTimeout), 0, 600_000, 0);
    if (changed.has('badgeMax')) this.badgeMax = clamp(Number(this.badgeMax), 1, 9999, 99);
    if (changed.has('theme') && this.theme !== undefined) {
      this.theme = enumOr(this.theme, BUTTON_GROUP_THEMES, 'auto');
    }
    if (changed.has('density') && this.density !== undefined) {
      this.density = enumOr(this.density, BUTTON_GROUP_DENSITIES, undefined);
    }
    if (changed.has('palette') && this.palette !== undefined) {
      this.palette = enumOr(this.palette, PALETTES, undefined);
    }
    if (changed.has('fontScale')) {
      this.fontScale = clamp(Number(this.fontScale), 0.5, 3, 1);
    }
    if (changed.has('bidi')) {
      this.bidi = enumOr(this.bidi, BUTTON_GROUP_BIDI, 'isolate');
      this.isolate = this.bidi !== 'none';
    } else if (changed.has('isolate')) {
      if (this.isolate === false) this.bidi = 'none';
      else if (this.bidi === 'none') this.bidi = 'isolate';
    }
    if (changed.has('writingMode')) {
      this.writingMode = enumOr(
        this.writingMode,
        BUTTON_GROUP_WRITING_MODES,
        'horizontal-tb',
      );
    }
    if (changed.has('unitSystem') && this.unitSystem !== undefined) {
      this.unitSystem = enumOr(
        this.unitSystem,
        BUTTON_GROUP_UNIT_SYSTEMS,
        undefined,
      );
    }
    if (changed.has('lineHeight')) {
      const lh = this.lineHeight?.trim();
      if (lh) this.style.setProperty('--war-button-group-line-height', lh);
      else this.style.removeProperty('--war-button-group-line-height');
    }
    if (changed.has('messages')) {
      const valid: Record<string, Message> = {};
      for (const [key, value] of Object.entries(this.messages ?? {})) {
        if (validateMessage(value).length === 0) valid[key] = value as Message;
      }
      this.catalog = valid;
    }
    if (typeof this.label !== 'string') this.label = '';
    if (changed.has('announceLevel')) {
      this.announceLevel = enumOr(this.announceLevel, ANNOUNCE_LEVELS, 'normal');
    }
    if (changed.has('textAlternative')) {
      this.textAlternative = enumOr(this.textAlternative, TEXT_ALTERNATIVES, 'hidden');
    }
    if (changed.has('motion')) {
      this.motion = enumOr(this.motion, MOTIONS, 'auto');
    }
    this.syncTheme();
  }

  // The attached look only applies in a straight, non-wrapping layout.
  private get wrapping(): boolean {
    return this.narrow && this.responsive === 'wrap';
  }

  private get stacked(): boolean {
    return this.narrow && this.responsive === 'stack';
  }

  private get axis(): 'x' | 'y' {
    return this.orientation === 'vertical' || this.stacked ? 'y' : 'x';
  }

  private get textDirection(): 'ltr' | 'rtl' {
    if (this.direction === 'rtl') return 'rtl';
    const dir = this.closest('[dir]')?.getAttribute('dir')?.toLowerCase();
    return dir === 'rtl' ? 'rtl' : 'ltr';
  }

  private get joined(): boolean {
    return this.attached && !this.wrapping;
  }

  private buttons(): HTMLElement[] {
    return [...this.children].filter(
      (child): child is HTMLElement =>
        child.localName === 'war-button' && !child.hasAttribute('slot'),
    );
  }

  private visibleButtons(): HTMLElement[] {
    return this.buttons().filter(
      (button) =>
        !button.hidden &&
        !this.overflowed.has(button) &&
        !button.hasAttribute('data-war-group-windowed'),
    );
  }

  private get hasMenuContent(): boolean {
    return this.querySelector(':scope > [slot="menu"]') !== null;
  }

  private get splitItems(): readonly WarButtonGroupSplitItem[] {
    if (!Array.isArray(this.splitMenu)) return [];
    return this.splitMenu.filter(
      (item: unknown): item is WarButtonGroupSplitItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as { label?: unknown }).label === 'string',
    );
  }

  private get hasMenuTrigger(): boolean {
    return this.hasMenuContent || this.splitItems.length > 0;
  }

  private get isRoving(): boolean {
    return this.roving || (this.toolbar && this.getAttribute('roving') !== 'false');
  }

  private get isShortcutsEnabled(): boolean {
    if (this.getAttribute('shortcuts') === 'false') return false;
    return Boolean(this.shortcuts) || this.pattern === 'format';
  }

  private get hasHeaderContent(): boolean {
    return this.querySelector(':scope > [slot="header"]') !== null;
  }

  private get hasTooltipContent(): boolean {
    return this.querySelector(':scope > [slot="tooltip"]') !== null;
  }

  /** Effective resolved theme (`light | dark | high-contrast`), following nearest region or system preference. */
  get resolvedTheme(): WarButtonGroupResolvedTheme {
    const view = this.ownerDocument.defaultView;
    const prefersDark =
      view?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    return resolveButtonGroupTheme(this, this.theme ?? 'auto', prefersDark);
  }

  /** Effective resolved density (`compact | comfortable | spacious`), including inherited region/config density. */
  get resolvedDensity(): 'compact' | 'comfortable' | 'spacious' {
    return (
      this.density ??
      inheritedButtonGroupDensity(this) ??
      WarUIConfig.get().density ??
      'comfortable'
    );
  }

  /** Active visual/interactive state names currently reflected on the host. */
  get states(): readonly WarButtonGroupState[] {
    const active: Record<WarButtonGroupState, boolean> = {
      hovered: this.stateHovered,
      selected: this.current().length > 0 || this.pressedValues.length > 0,
      focused: this.stateFocused,
      disabled: this.disabled || this.disabledByForm,
      loading:
        this.loading ||
        this.pending.size > 0 ||
        this.buttons().some((button) => button.hasAttribute('loading')),
      empty: this.buttons().filter((button) => !button.hidden).length === 0,
    };
    return BUTTON_GROUP_STATES.filter((name) => active[name]);
  }

  private syncTheme(): void {
    const explicit: WarButtonGroupTheme = this.theme ?? 'auto';
    if (explicit !== 'auto') {
      this.setAttribute('data-war-theme', explicit);
      this.themeApplied = true;
      if (this.regionThemeApplied) {
        this.removeAttribute('data-region-theme');
        this.regionThemeApplied = false;
      }
    } else {
      if (this.themeApplied) {
        this.removeAttribute('data-war-theme');
        this.themeApplied = false;
      }
      const inherited = inheritedDataThemeOnly(this);
      if (inherited) {
        this.setAttribute('data-region-theme', inherited);
        this.regionThemeApplied = true;
      } else if (this.regionThemeApplied) {
        this.removeAttribute('data-region-theme');
        this.regionThemeApplied = false;
      }
    }
    const density =
      this.density ??
      inheritedButtonGroupDensity(this) ??
      WarUIConfig.get().density;
    if (density) this.setAttribute('data-density', density);
    else this.removeAttribute('data-density');
  }

  private syncStates(): void {
    const active = this.states;
    if (active.length) this.setAttribute('data-state', active.join(' '));
    else this.removeAttribute('data-state');
    const set = this.internals?.states;
    if (!set) return;
    for (const name of BUTTON_GROUP_STATES) {
      try {
        if (active.includes(name)) set.add(name);
        else set.delete(name);
      } catch {
        // Older engines only accept dashed identifiers; `data-state` remains active.
      }
    }
  }

  private syncCustomStyles(): void {
    const desired = new Map<string, string>();
    if (this.brand?.color) {
      try {
        const built = createTheme(this.brand);
        for (const [k, v] of Object.entries(built.tokens)) desired.set(k, v);
      } catch {
        // Invalid brand input is ignored during live rendering.
      }
    }
    if (this.fontScale !== 1) {
      for (const [k, v] of Object.entries(buildFontScale(this.fontScale))) {
        desired.set(k, v);
      }
    }
    if (this.tokens) {
      for (const [key, raw] of Object.entries(this.tokens)) {
        if (!key.startsWith('--war-')) continue;
        const safe = sanitizeCssValue(raw);
        if (safe) desired.set(key, safe);
      }
    }

    const buttons = this.buttons();
    for (const old of this.paletteButtons) {
      if (!buttons.includes(old) || (!this.palette && !this.customPalette?.length)) {
        old.removeAttribute('data-war-group-palette-index');
        old.querySelector(':scope > [data-war-group-palette-cue]')?.remove();
        if (!this.nonce) {
          old.style.removeProperty('--war-button-background');
          old.style.removeProperty('--war-button-foreground');
          old.style.removeProperty('--war-button-border');
        }
      }
    }

    const paletteRules: string[] = [];
    const hasCustomPalette = Boolean(this.customPalette && this.customPalette.length > 0);
    if (this.palette || hasCustomPalette) {
      try {
        const spec = hasCustomPalette
          ? definePalette('categorical', this.customPalette!)
          : (this.palette as WarButtonGroupPaletteName);
        const scaled = buttonGroupPaletteScale(spec, buttons.length, this.resolvedTheme);
        for (const [k, v] of Object.entries(scaled.tokens)) desired.set(k, v);
        this.setAttribute('data-palette-active', '');
        const nextPaletteButtons = new Set<HTMLElement>();
        buttons.forEach((button, index) => {
          const entry = scaled.entries[index];
          if (!entry) return;
          nextPaletteButtons.add(button);
          const slotIndex = String(index + 1);
          button.setAttribute('data-war-group-palette-index', slotIndex);
          if (!button.querySelector(':scope > [slot="start"]')) {
            let cue = button.querySelector<HTMLElement>(':scope > [data-war-group-palette-cue]');
            if (!cue) {
              cue = button.ownerDocument.createElement('span');
              cue.setAttribute('data-war-group-palette-cue', '');
              cue.setAttribute('slot', 'start');
              cue.setAttribute('aria-hidden', 'true');
              button.append(cue);
            }
            if (cue.textContent !== entry.marker) cue.textContent = entry.marker;
          }
          if (this.nonce) {
            paletteRules.push(
              `::slotted(war-button[data-war-group-palette-index='${slotIndex}']) { --war-button-background: var(${entry.token}); --war-button-border: var(${entry.token}); --war-button-foreground: ${entry.foreground}; }`,
            );
          } else {
            button.style.setProperty('--war-button-background', `var(${entry.token})`);
            button.style.setProperty('--war-button-border', `var(${entry.token})`);
            button.style.setProperty('--war-button-foreground', entry.foreground);
          }
        });
        this.paletteButtons = nextPaletteButtons;
      } catch {
        this.removeAttribute('data-palette-active');
        this.paletteButtons.clear();
      }
    } else {
      this.removeAttribute('data-palette-active');
      this.paletteButtons.clear();
    }

    if (this.nonce) {
      if (this.stickyOffset !== 0) {
        desired.set('--war-button-group-offset', `${this.stickyOffset}px`);
      }
      for (const old of this.appliedHostVars) this.style.removeProperty(old);
      this.appliedHostVars.clear();

      const blocks: string[] = [];
      if (desired.size > 0) {
        const decls = [...desired.entries()].map(([k, v]) => `${k}: ${v};`).join(' ');
        blocks.push(`:host { ${decls} }`);
      }
      if (this.tip) {
        blocks.push(`[part='tooltip'] { left: ${this.tip.x}px; top: ${this.tip.y}px; }`);
      }
      if (this.indicatorVars) {
        blocks.push(
          `[part='indicator'] { --war-indicator-x: ${this.indicatorVars.x}; --war-indicator-y: ${this.indicatorVars.y}; --war-indicator-w: ${this.indicatorVars.w}; --war-indicator-h: ${this.indicatorVars.h}; }`,
        );
      }
      blocks.push(...paletteRules);
      this.cspShadowDisposer?.();
      this.cspShadowDisposer = undefined;
      if (blocks.length > 0 && this.shadowRoot) {
        this.cspShadowDisposer = installButtonGroupThemeSheet(blocks.join('\n'), {
          target: this.shadowRoot,
          nonce: this.nonce,
          id: 'shadow',
        });
      }
      return;
    }

    this.cspShadowDisposer?.();
    this.cspShadowDisposer = undefined;
    for (const old of this.appliedHostVars) {
      if (!desired.has(old)) {
        this.style.removeProperty(old);
        this.appliedHostVars.delete(old);
      }
    }
    for (const [k, v] of desired) {
      if (this.style.getPropertyValue(k) !== v) this.style.setProperty(k, v);
      this.appliedHostVars.add(k);
    }
    const tipEl = this.shadowRoot?.querySelector<HTMLElement>('[part="tooltip"]');
    if (tipEl) {
      if (this.tip) {
        tipEl.style.left = `${this.tip.x}px`;
        tipEl.style.top = `${this.tip.y}px`;
      } else {
        tipEl.style.removeProperty('left');
        tipEl.style.removeProperty('top');
      }
    }
  }

  private get overflowActive(): boolean {
    return this.overflow === 'menu' && this.overflowed.size > 0;
  }

  private get trailing(): ('overflow' | 'menu' | 'clear')[] {
    const list: ('overflow' | 'menu' | 'clear')[] = [];
    if (this.overflowActive) list.push('overflow');
    if (this.hasMenuTrigger) list.push('menu');
    if (this.clearVisible) list.push('clear');
    return list;
  }

  private measure(width: number): void {
    this.placeIndicator();
    if (this.toolbar) this.evaluateToolbarCollapse(width);
    const next =
      this.responsive !== 'none' &&
      width > 0 &&
      width < this.breakpoint;
    if (next === this.narrow) return;
    this.narrow = next;
    if (this.responsive !== 'none') {
      this.emit('responsive-change', { mode: this.responsive, active: next });
    }
  }

  private release(button: HTMLElement): void {
    this.restoreButtonText(button);
    releaseInherited(button, this.applied);
    this.unmanage(button);
    for (const extra of button.querySelectorAll(
      ':scope > [data-war-group-badge], :scope > [data-war-group-newtab], :scope > [data-war-group-palette-cue], :scope > [data-war-group-formatted], :scope > [data-war-group-display]',
    )) {
      extra.remove();
    }
    for (const name of [
      'aria-posinset',
      'aria-setsize',
      'data-war-group-badge-corner',
      'data-war-group-badge-place',
      'data-war-group-error',
      'data-war-group-position',
      'data-war-group-separator',
      'data-war-group-overflowed',
      'data-war-group-palette-index',
      'data-war-group-bidi',
      'data-war-group-windowed',
    ]) {
      button.removeAttribute(name);
    }
    button.style.removeProperty('--war-button-background');
    button.style.removeProperty('--war-button-foreground');
    button.style.removeProperty('--war-button-border');
  }

  private mark(element: Element, name: string, on: boolean, value = ''): void {
    if (on) element.setAttribute(name, value);
    else element.removeAttribute(name);
  }

  /** Applies shared attributes, corner positions and separators to the buttons. */
  private sync(): void {
    const buttons = this.buttons();
    for (const old of this.known) if (!buttons.includes(old)) this.release(old);
    this.known = new Set(buttons);
    const windowed = this.windowedButtons(buttons);
    const visibleSet = windowed.summarised ? new Set(windowed.visible) : undefined;
    const stretch = this.block || this.equalWidth;
    const compact = this.toolbar && this.toolbarState === 'compact';
    const shortcutPairs: { shortcut: string; value: unknown }[] = [];
    for (const button of buttons) {
      const fullText = this.text(button);
      const label = button.getAttribute('label')?.trim();
      const shortcut = button.getAttribute('shortcut')?.trim();
      if (this.isShortcutsEnabled && shortcut) {
        shortcutPairs.push({ shortcut, value: this.buttonValue(button) });
      }
      const preserveLabel =
        (this.pseudoLocale || (this.abbreviate !== undefined && this.abbreviate > 0)) &&
        fullText !== '';
      syncInherited(
        button,
        {
          size: this.size,
          variant: this.variant,
          tone: this.tone,
          appearance: this.appearance,
          'icon-only': this.iconOnly || compact ? '' : undefined,
          'full-width': stretch && this.axis === 'y' ? '' : undefined,
          title:
            ((this.iconOnly || compact) && (this.originalLabelAttr.get(button) ?? label)) ||
            (this.abbreviate && this.abbreviate > 0 && fullText ? fullText : undefined),
          'aria-label': preserveLabel ? fullText : undefined,
          dir: this.bidi === 'none' ? undefined : 'auto',
          disabled: this.disabled ? '' : undefined,
          loading: this.loading ? '' : undefined,
          description: this.describeButton(button),
          'aria-keyshortcuts': this.isShortcutsEnabled && shortcut ? shortcut : undefined,
        },
        this.applied,
        { size: 'md', variant: 'primary' },
      );
      this.mark(button, 'data-war-group-overflowed', this.overflowed.has(button));
      this.mark(button, 'data-war-group-bidi', this.bidi !== 'none', this.bidi);
      this.mark(
        button,
        'data-war-group-windowed',
        visibleSet !== undefined && !visibleSet.has(button),
      );
      this.syncContent(button);
      this.applyButtonFormatter(button);
    }
    if (this.isShortcutsEnabled && shortcutPairs.length > 1) {
      for (const conflict of detectShortcutConflicts(shortcutPairs)) {
        devWarn(
          'war-button-group',
          `duplicate shortcut "${conflict.combo}" on multiple buttons.`,
          WarButtonGroup.development || isDevMode(),
        );
      }
    }
    this.syncSelection(buttons);
    const visible = this.visibleButtons();
    const positions = positionsFor(visible.length + this.trailing.length);
    visible.forEach((button, index) => {
      button.setAttribute('data-war-group-position', positions[index] ?? 'only');
      button.setAttribute('aria-posinset', String(index + 1));
      button.setAttribute('aria-setsize', String(visible.length));
      const divider =
        index > 0 &&
        (this.separator === 'all' ||
          (this.separator === 'sections' && button.hasAttribute('data-group-section')));
      this.mark(button, 'data-war-group-separator', divider);
    });
    for (const button of buttons) {
      if (!visible.includes(button)) {
        button.removeAttribute('data-war-group-position');
        button.removeAttribute('data-war-group-separator');
        button.removeAttribute('aria-posinset');
        button.removeAttribute('aria-setsize');
      }
    }
    this.syncRoving();
    this.recoverFocusIfLost(buttons, visible);
    if (this.hasUpdated && this.baselineSnapshot) {
      this.announceMembershipDelta(buttons);
    }
    this.lastTrackedButtons = buttons;
  }

  /** Moves the buttons that do not fit into the overflow menu. */
  private fit(): void {
    const buttons = this.buttons().filter((button) => !button.hidden);
    const wanted = new Set<Element>();
    if (this.overflow === 'menu' && !this.narrow) {
      this.layoutReadCount += 1;
      const group = this.shadowRoot?.querySelector<HTMLElement>('[part="group"]');
      const more = this.shadowRoot?.querySelector<HTMLElement>('.trigger[data-kind="overflow"]');
      for (const button of buttons) button.removeAttribute('data-war-group-overflowed');
      const gap = group
        ? Number.parseFloat(this.ownerDocument.defaultView?.getComputedStyle(group).columnGap ?? '0') || 0
        : 0;
      const menu = this.shadowRoot?.querySelector<HTMLElement>('.trigger[data-kind="menu"]');
      const hidden = overflowIndices(
        buttons.map((button) => ({
          width: button.getBoundingClientRect().width,
          priority: priorityOf(button),
        })),
        this.getBoundingClientRect().width,
        more?.getBoundingClientRect().width || 40,
        this.joined ? 0 : gap,
        menu?.getBoundingClientRect().width ?? 0,
      );
      hidden.forEach((index) => {
        const button = buttons[index];
        if (button) wanted.add(button);
      });
      for (const button of wanted) button.setAttribute('data-war-group-overflowed', '');
    }
    const before = [...this.overflowed].filter((button) => this.known.has(button as HTMLElement));
    const same =
      before.length === wanted.size && before.every((button) => wanted.has(button));
    if (same) return;
    this.overflowed = wanted;
    if (this.openMenu === 'overflow' && wanted.size === 0) this.openMenu = null;
    this.emit('overflow-change', { count: wanted.size });
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!this.accessibleName && !this.hasHeaderContent) {
      this.recordWarning('needs an accessible name: set label or aria-label.');
      devWarn(
        'war-button-group',
        'needs an accessible name: set label or aria-label.',
        WarButtonGroup.development || isDevMode(),
      );
    }
    this.toggleAttribute('data-no-animate', !this.animated);
    this.toggleAttribute('data-compact', this.compact);
    this.setAttribute('data-health', this.health);
    if (changed.has('resizeMode') || changed.has('lazyParts')) {
      this.syncObservers();
    }
    this.sync();
    if (!this.baselineSnapshot) {
      this.baselineSnapshot = this.captureA11ySnapshot();
    }
    if (this.mode === 'single' && this.indicator === 'slider') {
      this.placeIndicator();
    }
    this.syncCustomStyles();
    this.syncStates();
    this.syncForm();
    this.syncLocale();
    if (this.overflow === 'menu' || changed.has('overflow')) this.fit();
    if ((changed as PropertyValues).has('openMenu') || changed.has('locale')) {
      this.afterToggle();
    }
    if (this.focusConfirm && this.confirming) {
      this.focusConfirm = false;
      this.shadowRoot
        ?.querySelector<HTMLElement>('.confirm-action[data-cancel]')
        ?.focus();
    }
    this.recordRender();
  }

  /** Loads the catalog for the active locale and fires `war-localechange` once per effective change. */
  private syncLocale(): void {
    const locale = this.effectiveLocale;
    const direction = this.resolvedDirection;
    if (locale !== this.loadedFor) {
      this.loadedFor = locale;
      void buttonGroupMessages.load(locale).then(
        () => {
          if (this.isConnected && this.loadedFor === locale) this.requestUpdate();
        },
        () => {
          /* English catalog stays available */
        },
      );
    }
    const key = `${locale}|${direction}`;
    const previous = this.announcedLocale;
    this.announcedLocale = key;
    if (previous !== undefined && previous !== key) {
      const announcement = this.tRaw('buttonGroupLocaleChanged', {
        language: locale,
      });
      const statusEl = this.shadowRoot?.querySelector('#locale-status');
      if (statusEl) statusEl.textContent = announcement;
      this.emit<WarButtonGroupLocaleChange>('localechange', {
        locale,
        direction,
      });
    }
  }

  private afterToggle(): void {
    const kind = this.openMenu;
    const focus = this.focusOnOpen;
    this.focusOnOpen = false;
    if (!kind) return;
    const panel = this.panel(kind);
    const trigger = this.trigger(kind);
    if (!panel || !trigger) return;
    panel.removeAttribute('data-flip-block');
    panel.removeAttribute('data-flip-inline');
    const view = this.ownerDocument.defaultView;
    const box = panel.getBoundingClientRect();
    const anchor = trigger.getBoundingClientRect();
    if (view && box.height > 0) {
      if (box.bottom > view.innerHeight && anchor.top >= box.height) {
        panel.setAttribute('data-flip-block', '');
      }
      if (box.left < 0 || box.right > view.innerWidth) {
        panel.setAttribute('data-flip-inline', '');
      }
    }
    if (focus) this.focusItem(kind, focus);
  }

  private trigger(kind: WarButtonGroupMenu): HTMLElement | null {
    return (
      this.shadowRoot?.querySelector<HTMLElement>(`.trigger[data-kind="${kind}"]`) ?? null
    );
  }

  private panel(kind: WarButtonGroupMenu): HTMLElement | null {
    return (
      this.shadowRoot?.querySelector<HTMLElement>(`[part="panel"][data-kind="${kind}"]`) ??
      null
    );
  }

  private menuItems(kind: WarButtonGroupMenu): HTMLElement[] {
    if (kind === 'overflow') {
      return [
        ...(this.panel('overflow')?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
      ];
    }
    if (this.splitItems.length > 0) {
      return [
        ...(this.panel('menu')?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
      ].filter((item) => item.getAttribute('aria-disabled') !== 'true');
    }
    const items: HTMLElement[] = [];
    for (const child of this.querySelectorAll<HTMLElement>(':scope > [slot="menu"]')) {
      if (child.matches(MENU_ITEM) && child.getAttribute('role') !== 'menu') items.push(child);
      else items.push(...child.querySelectorAll<HTMLElement>(MENU_ITEM));
    }
    return items.filter((item) => item.getAttribute('aria-disabled') !== 'true');
  }

  private focusItem(kind: WarButtonGroupMenu, which: 'first' | 'last' | HTMLElement): void {
    const items = this.menuItems(kind);
    const item = typeof which === 'string' ? (which === 'first' ? items[0] : items.at(-1)) : which;
    const target =
      item?.localName === 'war-button'
        ? item.shadowRoot?.querySelector<HTMLElement>('[part="base"]')
        : item;
    target?.focus();
  }

  private toggleMenu(kind: WarButtonGroupMenu | null, open: boolean): boolean {
    const source = kind ?? this.openMenu;
    if (!source) return false;
    if (open && (this.openMenu === source || !this.trigger(source))) {
      return this.openMenu === source;
    }
    if (!open && this.openMenu !== source) return true;
    if (!this.emit('menu-toggle', { open, source }, { cancelable: true })) return false;
    this.closeDisposer?.();
    this.closeDisposer = undefined;
    this.openMenu = open ? source : null;
    if (this.hasUpdated) {
      this.announce(
        open
          ? this.localize.message('buttonGroupMenuOpened')
          : this.localize.message('buttonGroupMenuClosed'),
        { level: 'verbose' },
      );
    }
    if (open) {
      const close = (event: Event): void => {
        if (!event.composedPath().includes(this)) this.hideMenu();
      };
      this.ownerDocument.addEventListener('pointerdown', close, true);
      this.closeDisposer = () =>
        this.ownerDocument.removeEventListener('pointerdown', close, true);
    }
    return true;
  }

  private readonly onTriggerClick = (event: Event): void => {
    const kind = (event.currentTarget as HTMLElement).dataset.kind as WarButtonGroupMenu;
    if (this.openMenu === kind) this.hideMenu();
    else {
      this.focusOnOpen = 'first';
      if (!this.showMenu(kind)) this.focusOnOpen = false;
    }
  };

  private readonly onTriggerKey = (event: KeyboardEvent): void => {
    const kind = (event.currentTarget as HTMLElement).dataset.kind as WarButtonGroupMenu;
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (this.openMenu === kind) this.focusItem(kind, event.key === 'ArrowDown' ? 'first' : 'last');
    else {
      this.focusOnOpen = event.key === 'ArrowDown' ? 'first' : 'last';
      if (!this.showMenu(kind)) this.focusOnOpen = false;
    }
  };

  private readonly onPanelKey = (event: KeyboardEvent): void => {
    const kind = this.openMenu;
    if (!kind) return;
    const items = this.menuItems(kind);
    const path = event.composedPath();
    const active = path.find((node) => items.includes(node as HTMLElement)) as
      | HTMLElement
      | undefined;
    const onTrigger = path.includes(this.trigger(kind) as EventTarget);
    if (!active && !onTrigger && event.key !== 'Escape' && event.key !== 'Tab') return;
    if (!active && onTrigger && event.key !== 'Escape' && event.key !== 'Tab') return;
    const at = active ? items.indexOf(active) : -1;
    const move = (target: HTMLElement | undefined): void => {
      event.preventDefault();
      if (target) this.focusItem(kind, target);
    };
    if (event.key === 'ArrowDown') move(items[(at + 1) % items.length]);
    else if (event.key === 'ArrowUp') move(items[(at - 1 + items.length) % items.length]);
    else if (event.key === 'Home') move(items[0]);
    else if (event.key === 'End') move(items.at(-1));
    else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      this.hideMenu();
      this.trigger(kind)?.focus();
    } else if (event.key === 'Tab') this.hideMenu();
  };

  private readonly onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget;
    if (this.openMenu && next instanceof Node && !this.contains(next) && !this.shadowRoot?.contains(next)) {
      this.hideMenu();
    }
  };

  private activate(button: HTMLElement): void {
    const blocked =
      button.hasAttribute('disabled') ||
      button.hasAttribute('soft-disabled') ||
      button.hasAttribute('loading');
    if (blocked) return;
    this.hideMenu();
    button.click();
    this.trigger('overflow')?.focus();
  }

  // ---- Selection (single / multiple) ----

  private limits() {
    return limitsFor(this.mode, this.min, this.max, this.required);
  }

  /** The value of a button: its `value` property (any type) or, when empty, its label. */
  private buttonValue(button: HTMLElement): unknown {
    const value = (button as HTMLElement & { value?: unknown }).value;
    return value !== undefined && value !== null && value !== ''
      ? value
      : this.text(button);
  }

  private isLink(button: HTMLElement): boolean {
    return button.hasAttribute('href');
  }

  /** Buttons that take part in the selection (links only navigate). */
  private selectables(): HTMLElement[] {
    return this.buttons().filter((button) => !this.isLink(button));
  }

  private buttonValues(): unknown[] {
    return this.selectables().map((button) => this.buttonValue(button));
  }

  private indexOfValue(value: unknown): number {
    return this.buttons().findIndex(
      (button) => !this.isLink(button) && sameValue(this.buttonValue(button), value),
    );
  }

  /** Selected values that exist on a button, in button order. */
  private current(): unknown[] {
    if (this.mode === 'action') return [];
    return effective(this.selected, this.buttonValues(), this.limits().max);
  }

  private ordered(list: readonly unknown[]): unknown[] {
    return effective(list, this.buttonValues(), 0);
  }

  /** Values currently selected, in button order (empty in `action` mode). */
  get selectedValues(): readonly unknown[] {
    return this.current();
  }

  private fromProps(): unknown[] {
    if (this.mode === 'single') {
      return this.value === undefined || this.value === null ? [] : [this.value];
    }
    if (this.mode === 'multiple') {
      if (Array.isArray(this.values)) return [...(this.values)];
      return this.value === undefined || this.value === null ? [] : [this.value];
    }
    return [];
  }

  private defaultList(): unknown[] {
    const single =
      this.defaultValue === undefined || this.defaultValue === null
        ? undefined
        : [this.defaultValue];
    const list =
      this.mode === 'multiple'
        ? ((this.defaultValues) ?? single)
        : single;
    return list ? [...list] : [...this.initial];
  }

  private get clearVisible(): boolean {
    return (
      this.clearable &&
      this.mode !== 'action' &&
      this.limits().min === 0 &&
      this.current().length > 0
    );
  }

  private isBlocked(button: HTMLElement): boolean {
    return (
      button.hasAttribute('disabled') ||
      button.hasAttribute('soft-disabled') ||
      button.hasAttribute('loading')
    );
  }

  private unmanage(button: HTMLElement): void {
    if (
      !button.hasAttribute('data-war-group-pressed') &&
      !button.hasAttribute('data-war-group-mixed')
    ) {
      return;
    }
    for (const name of [
      'pressed',
      'data-war-group-pressed',
      'data-war-group-selected',
      'data-war-group-mixed',
      'aria-pressed',
    ]) {
      button.removeAttribute(name);
    }
    button.shadowRoot
      ?.querySelector<HTMLElement>('[part="base"]')
      ?.removeAttribute('aria-pressed');
    button.querySelector(':scope > [data-war-group-check]')?.remove();
  }

  private isMixedValue(button: HTMLElement, value: unknown): boolean {
    if (button.hasAttribute('data-war-group-option-mixed')) return true;
    return (
      Array.isArray(this.mixedValues) &&
      this.mixedValues.some((item) => sameValue(item, value))
    );
  }

  private applyMixedBase(button: HTMLElement, mixed: boolean): void {
    const syncBase = (): void => {
      const base = button.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
      if (!base) return;
      if (mixed) base.setAttribute('aria-pressed', 'mixed');
      else if (base.getAttribute('aria-pressed') === 'mixed') {
        base.removeAttribute('aria-pressed');
      }
    };
    syncBase();
    const updatable = button as HTMLElement & { updateComplete?: Promise<boolean> };
    if (mixed && updatable.updateComplete) {
      void updatable.updateComplete.then(() => {
        if (button.hasAttribute('data-war-group-mixed')) syncBase();
      });
    }
  }

  /** Mirrors the selection on the buttons: `pressed`, mixed state, a marker and the optional check. */
  private syncSelection(buttons: HTMLElement[]): void {
    if (this.mode === 'action') {
      for (const button of buttons) this.unmanage(button);
      return;
    }
    const picked = this.current();
    const seen: unknown[] = [];
    for (const button of buttons) {
      if (this.isLink(button)) {
        this.unmanage(button);
        continue;
      }
      if (
        this.pattern === 'pager' &&
        button.hasAttribute('data-war-group-pager-nav') &&
        button.getAttribute('data-war-group-pager-nav') !== 'page'
      ) {
        this.unmanage(button);
        continue;
      }
      const value = this.buttonValue(button);
      const first = !seen.some((item) => sameValue(item, value));
      seen.push(value);
      if (!first) devWarn('war-button-group', `duplicate button value "${serialize(value)}" is ignored.`, WarButtonGroup.development || isDevMode());
      const on = first && picked.some((item) => sameValue(item, value));
      const mixed = first && !on && this.isMixedValue(button, value);
      if (mixed) {
        button.removeAttribute('pressed');
        button.removeAttribute('data-war-group-selected');
        if (!button.hasAttribute('data-war-group-pressed')) {
          button.setAttribute('data-war-group-pressed', '');
        }
        button.setAttribute('data-war-group-mixed', '');
        button.setAttribute('aria-pressed', 'mixed');
        this.applyMixedBase(button, true);
        this.setCheck(button, false);
      } else {
        button.removeAttribute('data-war-group-mixed');
        button.removeAttribute('aria-pressed');
        this.applyMixedBase(button, false);
        if (button.getAttribute('pressed') !== String(on)) {
          button.setAttribute('pressed', String(on));
        }
        if (!button.hasAttribute('data-war-group-pressed')) {
          button.setAttribute('data-war-group-pressed', '');
        }
        this.mark(button, 'data-war-group-selected', on);
        this.setCheck(button, on && this.indicator === 'check' && !this.iconOnly);
      }
    }
  }

  private setCheck(button: HTMLElement, on: boolean): void {
    const existing = button.querySelector(':scope > [data-war-group-check]');
    if (!on) {
      existing?.remove();
      return;
    }
    if (existing || button.querySelector(':scope > [slot="start"]')) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = button.ownerDocument.createElementNS(ns, 'svg');
    for (const [name, value] of [
      ['slot', 'start'],
      ['viewBox', '0 0 16 16'],
      ['width', '1em'],
      ['height', '1em'],
      ['aria-hidden', 'true'],
      ['focusable', 'false'],
      ['data-war-group-check', ''],
    ] as const) {
      svg.setAttribute(name, value);
    }
    const path = button.ownerDocument.createElementNS(ns, 'path');
    path.setAttribute('d', 'M3 8.5l3 3 7-7');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '2');
    svg.append(path);
    button.append(svg);
  }

  /** Positions the sliding indicator under the selected button. */
  private placeIndicator(): void {
    const bar = this.shadowRoot?.querySelector<HTMLElement>('[part="indicator"]');
    const group = this.shadowRoot?.querySelector<HTMLElement>('[part="group"]');
    if (!bar || !group) return;
    const target = this.visibleButtons().find((button) =>
      button.hasAttribute('data-war-group-selected'),
    );
    bar.toggleAttribute('data-empty', !target);
    if (!target) {
      this.indicatorVars = null;
      return;
    }
    this.layoutReadCount += 1;
    const box = group.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const coords = {
      x: `${rect.left - box.left}px`,
      y: `${rect.top - box.top}px`,
      w: `${rect.width}px`,
      h: `${rect.height}px`,
    };
    this.indicatorVars = coords;
    if (!this.nonce) {
      bar.style.setProperty('--war-indicator-x', coords.x);
      bar.style.setProperty('--war-indicator-y', coords.y);
      bar.style.setProperty('--war-indicator-w', coords.w);
      bar.style.setProperty('--war-indicator-h', coords.h);
    }
  }

  private say(text: string): void {
    this.activeClock.clearTimeout(this.feedbackTimer);
    this.feedback = text;
    if (text) {
      this.announce(text, { level: 'minimal' });
      this.feedbackTimer = this.activeClock.setTimeout(
        () => (this.feedback = ''),
        4000,
      );
    }
  }

  private refuse(kind: LimitKind, value: unknown): void {
    const limit = this.limits()[kind];
    this.emit('limit', { kind, limit, value });
    this.say(this.t(kind === 'min' ? 'selectionMin' : 'selectionMax', { n: limit }));
  }

  /** Writes the selection and mirrors it on `value` and `values`. */
  private setSelection(next: unknown[]): void {
    this.selected = next;
    this.value = next[0];
    this.values = [...next];
  }

  /** Asks to change the selection; the host may cancel, or own the state when `controlled`. */
  private request(
    list: unknown[],
    source: WarButtonGroupChangeSource,
    interactionSource: 'pointer' | 'keyboard' | 'api' = 'pointer',
  ): boolean {
    const previous = this.current();
    const next = this.ordered(list);
    if (sameList(previous, next)) return false;
    const indices = next.map((value) => this.indexOfValue(value));
    const detail: WarButtonGroupChange = {
      value: next[0] ?? null,
      values: next,
      previous,
      source,
      index: indices[0] ?? -1,
      indices,
    };
    if (!this.emit('change-request', detail, { cancelable: true })) return false;
    if (this.controlled) return true;
    this.setSelection(next);
    if (source !== 'reset') this.savePersisted();
    this.emit('change', detail);
    if (this.pattern === 'range') {
      this.emitRangeChange(detail.value);
    }
    this.emitInteraction(
      source === 'clear' ? 'clear' : source === 'reset' ? 'reset' : 'select',
      detail.value,
      detail.index,
      interactionSource,
    );
    if (next.length === 0) {
      this.announce(this.localize.message('selectionCleared'), { level: 'normal' });
    } else {
      const names = next
        .map((v) => {
          const btn = this.selectables().find((b) => sameValue(this.buttonValue(b), v));
          return btn ? this.text(btn) : serialize(v);
        })
        .filter(Boolean);
      if (names.length > 0) {
        this.announce(
          this.localize.message('buttonGroupSelectedItems', { items: names.join(', ') }),
          { level: 'normal' },
        );
      }
    }
    return true;
  }

  private toggle(value: unknown): boolean {
    const current = this.current();
    const limits = this.limits();
    const on = current.some((item) => sameValue(item, value));
    const blocked = refusal(current, !on, limits, this.mode);
    if (blocked) {
      this.refuse(blocked, value);
      return false;
    }
    let next: unknown[];
    if (this.mode === 'single') next = on ? [] : [value];
    else next = on ? current.filter((item) => !sameValue(item, value)) : [...current, value];
    const done = this.request(next, 'click', 'pointer');
    if (done && !this.controlled && Array.isArray(this.mixedValues)) {
      this.mixedValues = this.mixedValues.filter((item) => !sameValue(item, value));
    }
    return done;
  }

  private readonly onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented || this.disabledByForm) return;
    const buttons = this.buttons();
    const path = event.composedPath();
    const index = buttons.findIndex((button) => path.includes(button));
    const button = buttons[index];
    if (!button || this.isBlocked(button)) return;
    const value = this.buttonValue(button);
    if (this.isRoving) {
      const visible = this.rovingElements();
      const at = visible.indexOf(button);
      if (at >= 0) this.rovingIndex = at;
    }
    this.emit('select', { value, index, button, mode: this.mode });
    if (this.pattern === 'pager') {
      const nav = button.getAttribute('data-war-group-pager-nav');
      if (nav === 'prev') {
        this.goToPage(this.page - 1, 'pointer');
        return;
      }
      if (nav === 'next') {
        this.goToPage(this.page + 1, 'pointer');
        return;
      }
      if (nav === 'page') {
        const targetPage = Number(button.getAttribute('data-war-group-page'));
        if (Number.isFinite(targetPage)) {
          this.goToPage(targetPage, 'pointer');
          return;
        }
      }
    }
    if (this.mode === 'action' || this.isLink(button)) {
      this.toggleOwn(button, index, value);
      this.emit('action', { value, index, button });
      this.emitInteraction(
        this.splitMenu && index === 0 ? 'split' : 'action',
        value,
        index,
        'pointer',
        button.hasAttribute('data-private'),
      );
      this.runHandler(button, index, value);
      return;
    }
    const first = this.selectables().find((item) =>
      sameValue(this.buttonValue(item), value),
    );
    if (first === button && this.toggle(value)) this.offerUndo(button);
  };

  /** Clears the selection. Returns false when nothing changed or `min`/`required` forbids it. */
  clear(): boolean {
    if (this.mode === 'action' || this.current().length === 0) return false;
    if (this.limits().min > 0) {
      this.refuse('min', undefined);
      return false;
    }
    const done = this.request([], 'clear');
    if (done && !this.controlled) this.say(this.t('selectionCleared'));
    return done;
  }

  /** Selects every enabled button, up to `max`. `multiple` mode only. */
  selectAll(): boolean {
    if (this.mode !== 'multiple') return false;
    const current = this.current();
    const next = [...current];
    const { max } = this.limits();
    let truncated = false;
    for (const button of this.selectables()) {
      const value = this.buttonValue(button);
      if (this.isBlocked(button) || next.some((item) => sameValue(item, value))) continue;
      if (max > 0 && next.length >= max) {
        truncated = true;
        break;
      }
      next.push(value);
    }
    const done = this.request(next, 'select-all');
    if (truncated) this.refuse('max', undefined);
    return done;
  }

  /** Inverts the selection of every enabled button. Refused when the result breaks `min` or `max`. */
  invert(): boolean {
    if (this.mode !== 'multiple') return false;
    const current = this.current();
    const next: unknown[] = [];
    for (const button of this.selectables()) {
      const value = this.buttonValue(button);
      const on = current.some((item) => sameValue(item, value));
      if (next.some((item) => sameValue(item, value))) continue;
      if (this.isBlocked(button) ? on : !on) next.push(value);
    }
    const { min, max } = this.limits();
    if (next.length < min || (max > 0 && next.length > max)) {
      this.refuse(next.length < min ? 'min' : 'max', undefined);
      return false;
    }
    return this.request(next, 'invert');
  }

  /** Restores the default selection (`default-value(s)`, else the initial one) and clears any persisted choice. */
  reset(): boolean {
    this.clearPersisted();
    if (this.mode === 'action') return false;
    return this.request(this.defaultList(), 'reset', 'api');
  }

  /**
   * Imperatively selects a value (or array of values in `multiple` mode).
   * Safe before mount, with removed nodes, and across rapid synchronous calls.
   * Emits `war-change-request` (cancelable), then `war-change`, then `war-button-group-interaction`.
   */
  select(target: unknown): boolean {
    if (this.disabled || this.disabledByForm) return false;
    if (this.options !== undefined || this.pattern !== 'none') {
      this.syncManagedOptions();
    }
    if (this.pattern === 'pager' && typeof target === 'number') {
      return this.goToPage(target, 'api');
    }
    if (this.mode === 'action') return false;
    if (!this.defaultsApplied) {
      this.defaultsApplied = true;
      const given = this.value !== undefined || this.values !== undefined;
      this.initial = given ? this.fromProps() : [];
      this.selected = given ? this.initial : this.defaultList();
    }
    const wanted = Array.isArray(target)
      ? target
      : target === undefined || target === null
        ? []
        : [target];
    const valid = this.ordered(wanted);
    if (wanted.length > 0 && valid.length === 0) return false;
    const { min, max } = this.limits();
    if (valid.length < min) {
      this.refuse('min', valid[0]);
      return false;
    }
    if (max > 0 && valid.length > max) {
      this.refuse('max', valid[0]);
      return false;
    }
    return this.request(valid, 'api', 'api');
  }

  /**
   * Imperatively moves focus into the group (or to a specific button by `index` or `value`).
   * Safe before mount and when target nodes have been removed.
   */
  override focus(
    options?: FocusOptions & { index?: number; value?: unknown },
  ): void {
    if (!this.isConnected) return;
    const focusables = this.rovingElements().filter((el) => !this.isElementDisabled(el));
    if (focusables.length === 0) return;

    let target: HTMLElement | undefined;
    if (options?.value !== undefined) {
      target = focusables.find(
        (el) => el.localName === 'war-button' && sameValue(this.buttonValue(el), options.value),
      );
    } else if (typeof options?.index === 'number') {
      const idx = Math.floor(options.index);
      if (Number.isFinite(idx) && idx >= 0 && idx < focusables.length) {
        target = focusables[idx];
      }
    } else if (this.isRoving && focusables[this.rovingIndex]) {
      target = focusables[this.rovingIndex];
    } else {
      target =
        focusables.find((el) => el.hasAttribute('data-war-group-selected')) ??
        focusables[0];
    }
    if (!target || !target.isConnected) return;
    if (this.isRoving) {
      const idx = this.rovingElements().indexOf(target);
      if (idx >= 0) {
        this.rovingIndex = idx;
        this.syncRoving();
      }
    }
    this.focusElement(target, options);
  }

  /** Returns the resolved date range for `pattern="range"` (or `null` outside range pattern). */
  get selectedRange(): WarButtonGroupDateRange | null {
    if (this.pattern !== 'range') return null;
    const active = this.current()[0];
    const preset = typeof active === 'string' ? active : null;
    const button = this.buttons().find((b) => sameValue(this.buttonValue(b), active));
    return resolveDateRange(
      preset,
      this.rangeStart,
      this.rangeEnd,
      undefined,
      this.localize.locale,
      button ? this.optionData.get(button) : undefined,
    );
  }

  /** Returns the original option payload attached to a button or value. */
  getOptionData(target?: unknown): unknown {
    if (target instanceof HTMLElement) return this.optionData.get(target);
    const val = target === undefined ? this.current()[0] : target;
    const button = this.buttons().find((b) => sameValue(this.buttonValue(b), val));
    return button ? this.optionData.get(button) : undefined;
  }

  /** Clears the persisted storage entry for `persistKey`, if any. */
  clearPersisted(): boolean {
    const key = this.persistKey?.trim();
    if (!key) return false;
    const storage = resolveStorage(this.persistStorage, this.ownerDocument.defaultView);
    const ok = clearPersistedChoice(storage, key);
    this.emit('button-group-persist', { action: 'clear', key, ok });
    return ok;
  }

  private readonly onClear = (): void => {
    if (this.readOnly || this.disabled) return;
    if (this.clear() && !this.controlled) {
      this.visibleButtons()[0]
        ?.shadowRoot?.querySelector<HTMLElement>('[part="base"]')
        ?.focus();
    }
  };

  // ---- Form ----

  private syncForm(): void {
    const internals = this.internals;
    if (!internals) return;
    const selecting = this.mode !== 'action';
    const picked = selecting ? this.current() : [];
    if (this.name && picked.length > 0 && !this.disabledByForm) {
      const data = new FormData();
      for (const value of picked) data.append(this.name, serialize(value));
      internals.setFormValue(data);
    } else {
      internals.setFormValue(null);
    }
    const { min } = this.limits();
    const anchor = this.shadowRoot?.querySelector<HTMLElement>('[part="group"]') ?? undefined;
    if (selecting && picked.length === 0 && min > 0) {
      internals.setValidity({ valueMissing: true }, this.tRaw('selectionRequired'), anchor);
    } else if (selecting && picked.length < min) {
      internals.setValidity({ rangeUnderflow: true }, this.tRaw('selectionMin', { n: min }), anchor);
    } else {
      internals.setValidity({});
    }
  }

  formResetCallback(): void {
    if (this.mode !== 'action') this.setSelection(this.ordered(this.defaultList()));
  }

  formDisabledCallback(disabled: boolean): void {
    this.disabledByForm = disabled;
    this.requestUpdate();
  }

  formStateRestoreCallback(state: string | File | FormData | null): void {
    if (this.mode === 'action' || state === null || state instanceof File) return;
    const wanted = typeof state === 'string' ? [state] : state.getAll(this.name).map(String);
    this.setSelection(
      this.buttonValues().filter((value) => wanted.includes(serialize(value))),
    );
  }

  // ---- Behaviour: content, tooltips, confirm, actions, undo, repeat ----

  private detailOf(button: HTMLElement): WarButtonGroupAction {
    return {
      value: this.buttonValue(button),
      index: this.buttons().indexOf(button),
      button,
    };
  }

  private focusButton(button: HTMLElement): void {
    button.shadowRoot?.querySelector<HTMLElement>('[part="base"]')?.focus();
  }

  private buttonAt(event: Event): HTMLElement | undefined {
    const path = event.composedPath();
    return this.buttons().find((button) => path.includes(button));
  }

  private formatBadge(button: HTMLElement): string | undefined {
    return formatButtonGroupBadge(button.getAttribute('badge'), this.badgeMax, {
      locale: this.effectiveLocale,
      numberFormat: this.numberFormat,
      numberingSystem: this.numberingSystem,
    });
  }

  private formatButtonContent(
    button: HTMLElement,
    unitDisplay: 'short' | 'long' | 'narrow' = 'short',
  ): string | undefined {
    const dateRaw =
      button.getAttribute('data-relative-date') ??
      button.getAttribute('data-date');
    if (dateRaw !== null) {
      return formatButtonGroupDate(dateRaw, {
        locale: this.effectiveLocale,
        dateFormat: this.dateFormat,
        calendar: this.calendar,
        timeZone: this.timeZone,
        numberingSystem: this.numberingSystem,
        relative: button.hasAttribute('data-relative-date'),
      });
    }
    const amountRaw = button.getAttribute('data-amount');
    const percentRaw = button.getAttribute('data-percent');
    const numberRaw = button.getAttribute('data-number');
    const rawCurrency = button.getAttribute('data-currency');
    const rawUnit = button.getAttribute('data-unit');
    const btnCurrency =
      rawCurrency ?? (rawUnit !== null ? undefined : this.currency);
    const btnUnit =
      rawUnit ?? (rawCurrency !== null ? undefined : this.unit);
    if (percentRaw !== null) {
      const ratio = normalizeNumericInput(percentRaw);
      return ratio === undefined
        ? undefined
        : formatButtonGroupPercent(ratio, {
            locale: this.effectiveLocale,
            numberingSystem: this.numberingSystem,
            numberFormat: this.numberFormat,
          });
    }
    if (amountRaw !== null || (numberRaw !== null && (btnCurrency || btnUnit))) {
      const amount = normalizeNumericInput(amountRaw ?? numberRaw);
      return amount === undefined
        ? undefined
        : formatButtonGroupQuantity(amount, {
            locale: this.effectiveLocale,
            currency: btnCurrency,
            unit: btnUnit,
            unitSystem: this.unitSystem,
            unitDisplay,
            numberingSystem: this.numberingSystem,
            numberFormat: this.numberFormat,
          });
    }
    if (numberRaw !== null) {
      const num = normalizeNumericInput(numberRaw);
      return num === undefined
        ? undefined
        : formatButtonGroupNumber(num, {
            locale: this.effectiveLocale,
            numberFormat: this.numberFormat,
            numberingSystem: this.numberingSystem,
          });
    }
    return undefined;
  }

  private restoreButtonText(button: HTMLElement): void {
    const display = button.querySelector(':scope > [data-war-group-display]');
    if (display) {
      const original = this.originalText.get(button);
      display.remove();
      if (original !== undefined) {
        button.prepend(button.ownerDocument.createTextNode(original));
      }
      this.originalText.delete(button);
    }
    const originalLabel = this.originalLabelAttr.get(button);
    if (originalLabel !== undefined) {
      button.setAttribute('label', originalLabel);
      this.originalLabelAttr.delete(button);
    }
  }

  private describeButton(button: HTMLElement): string | undefined {
    const badge = this.formatBadge(button);
    const note = button.getAttribute('badge-label')?.trim();
    const spokenFormatted = this.formatButtonContent(button, 'long');
    const fullLabel =
      this.abbreviate && this.abbreviate > 0 ? this.text(button) : undefined;
    return joinDescription([
      button.getAttribute('tooltip')?.slice(0, 500) ?? fullLabel,
      spokenFormatted,
      badge ? (note ? `${badge} ${note}` : badge) : undefined,
    ]);
  }

  /** Badge, formatted values, hidden "opens in a new tab" hint, display transforms and accessible-name check of a button. */
  private syncContent(button: HTMLElement): void {
    const doc = button.ownerDocument;
    const text = this.formatBadge(button);
    let badge = button.querySelector<HTMLElement>(':scope > [data-war-group-badge]');
    if (text === undefined) badge?.remove();
    else {
      if (!badge) {
        badge = doc.createElement('span');
        badge.setAttribute('data-war-group-badge', '');
        badge.setAttribute('slot', 'end');
        badge.setAttribute('aria-hidden', 'true');
        button.append(badge);
      }
      if (badge.textContent !== text) badge.textContent = text;
      badge.setAttribute('data-war-group-badge-place', this.badgePosition);
      if (this.nonce) {
        badge.removeAttribute('style');
      } else {
        const style = BADGE_STYLE + (BADGE_PLACE[this.badgePosition] ?? '');
        if (badge.getAttribute('style') !== style) badge.setAttribute('style', style);
      }
    }
    this.mark(button, 'data-war-group-badge-corner', text !== undefined && this.badgePosition !== 'end');

    const formatted = this.formatButtonContent(button);
    let formattedEl = button.querySelector<HTMLElement>(':scope > [data-war-group-formatted]');
    if (formatted === undefined) {
      formattedEl?.remove();
    } else {
      if (!formattedEl) {
        formattedEl = doc.createElement('span');
        formattedEl.setAttribute('data-war-group-formatted', '');
        button.append(formattedEl);
      }
      const hasOwn = (this.originalText.get(button) ?? this.ownText(button)) !== '';
      if (hasOwn) {
        formattedEl.setAttribute('slot', 'end');
        formattedEl.setAttribute('style', 'margin-inline-start:var(--war-space-xs);');
      } else {
        formattedEl.removeAttribute('slot');
        formattedEl.removeAttribute('style');
      }
      if (formattedEl.textContent !== formatted) formattedEl.textContent = formatted;
    }

    const needTransform =
      this.pseudoLocale || (this.abbreviate !== undefined && this.abbreviate > 0);
    if (!needTransform) {
      this.restoreButtonText(button);
    } else {
      const transform = (raw: string): string => {
        const abbr =
          this.abbreviate && this.abbreviate > 0
            ? abbreviateButtonLabel(raw, this.abbreviate, this.effectiveLocale)
            : raw;
        return this.pseudoLocale ? toPseudoLocale(abbr) : abbr;
      };
      const labelAttr = this.originalLabelAttr.get(button) ?? button.getAttribute('label')?.trim();
      const rawText = this.originalText.get(button) ?? this.ownText(button);
      if (rawText !== '') {
        if (!this.originalText.has(button)) {
          this.originalText.set(button, rawText);
          for (const node of [...button.childNodes]) {
            if (node.nodeType === Node.TEXT_NODE) node.remove();
          }
        }
        let display = button.querySelector<HTMLElement>(':scope > [data-war-group-display]');
        if (!display) {
          display = doc.createElement('span');
          display.setAttribute('data-war-group-display', '');
          button.prepend(display);
        }
        const shown = transform(this.originalText.get(button) ?? rawText);
        if (display.textContent !== shown) display.textContent = shown;
      } else if (labelAttr) {
        if (!this.originalLabelAttr.has(button)) {
          this.originalLabelAttr.set(button, labelAttr);
        }
        const shown = transform(labelAttr);
        if (button.getAttribute('label') !== shown) button.setAttribute('label', shown);
      }
    }

    let hint = button.querySelector<HTMLElement>(':scope > [data-war-group-newtab]');
    if (this.isLink(button) && opensNewTab(button.getAttribute('target'))) {
      if (!hint) {
        hint = doc.createElement('span');
        hint.setAttribute('data-war-group-newtab', '');
        if (!this.nonce) hint.setAttribute('style', SR_ONLY);
        button.append(hint);
      } else if (this.nonce) {
        hint.removeAttribute('style');
      }
      const note = ` (${this.tRaw('opensNewTab')})`;
      if (hint.textContent !== note) hint.textContent = note;
    } else hint?.remove();
    if (this.nonce && !this.cspLightDisposer && (text !== undefined || hint)) {
      const root = this.getRootNode();
      const target: Document | ShadowRoot =
        root instanceof ShadowRoot || root instanceof Document ? root : doc;
      this.cspLightDisposer = installButtonGroupThemeSheet(LIGHT_CSP_CSS, {
        target,
        nonce: this.nonce,
        id: 'light',
      });
    }
    if (
      !this.warned.has(button) &&
      !button.getAttribute('label')?.trim() &&
      !button.getAttribute('aria-label') &&
      this.ownText(button) === '' &&
      !this.originalText.has(button) &&
      !formatted &&
      !button.querySelector(':scope > [alt], :scope > [aria-label], :scope > [title]')
    ) {
      this.warned.add(button);
      devWarn(
        'war-button-group',
        'a button has no accessible name: add text, label or aria-label.',
        WarButtonGroup.development || isDevMode(),
      );
    }
  }

  /** Values of the standalone toggle buttons that are pressed (`action` mode). */
  get pressedValues(): readonly unknown[] {
    if (this.mode !== 'action') return [];
    return this.buttons()
      .filter(
        (button) =>
          !this.isLink(button) &&
          button.hasAttribute('pressed') &&
          button.getAttribute('pressed') !== 'false',
      )
      .map((button) => this.buttonValue(button));
  }

  /** Marks a button as loading (or not) by element or index. Returns false for an unknown button. */
  setLoading(target: HTMLElement | number, loading = true): boolean {
    const buttons = this.buttons();
    const button = typeof target === 'number' ? buttons[target] : buttons.find((item) => item === target);
    if (!button) return false;
    if (button.hasAttribute('loading') === loading) return true;
    button.toggleAttribute('loading', loading);
    this.emit('loading-change', { ...this.detailOf(button), loading });
    return true;
  }

  // Tooltips
  private scheduleTip(button: HTMLElement, delay: number): void {
    this.activeClock.clearTimeout(this.tipTimer);
    const text = button.getAttribute('tooltip')?.trim().slice(0, 500) ?? '';
    if (!text && !this.hasTooltipContent) {
      this.hideTip();
      return;
    }
    this.tipButton = button;
    const show = (): void => {
      this.layoutReadCount += 1;
      const wrap = this.shadowRoot?.querySelector('.wrap')?.getBoundingClientRect();
      const box = button.getBoundingClientRect();
      this.tip = {
        text,
        x: box.left - (wrap?.left ?? 0) + box.width / 2,
        y: box.top - (wrap?.top ?? 0),
      };
    };
    if (delay <= 0) show();
    else this.tipTimer = this.activeClock.setTimeout(show, delay);
  }

  private hideTip(): void {
    this.activeClock.clearTimeout(this.tipTimer);
    this.tipButton = undefined;
    if (this.tip) this.tip = null;
  }

  private readonly onInteraction = (event: Event): void => {
    const button = this.buttonAt(event);
    switch (event.type) {
      case 'pointerover':
        if (!this.pointerDisabled && button && (event as PointerEvent).pointerType !== 'touch') {
          this.scheduleTip(button, this.tooltipDelay);
        }
        break;
      case 'pointerout': {
        const next = (event as PointerEvent).relatedTarget;
        const tipEl = this.shadowRoot?.querySelector('[part="tooltip"]');
        if (!(next instanceof Node && (this.tipButton?.contains(next) || tipEl?.contains(next)))) {
          this.hideTip();
        }
        break;
      }
      case 'focusin':
        this.stateFocused = true;
        this.syncStates();
        if (button) {
          this.lastFocusedButton = button;
          if (this.showOnFocus) this.scheduleTip(button, 0);
        }
        break;
      case 'focusout': {
        const next = (event as FocusEvent).relatedTarget;
        this.stateFocused =
          next instanceof Node &&
          (this.contains(next) || Boolean(this.shadowRoot?.contains(next)));
        this.syncStates();
        this.hideTip();
        this.repeating?.stop();
        break;
      }
      case 'pointerdown':
        this.hideTip();
        if (!this.pointerDisabled && button && ((event as PointerEvent).button ?? 0) === 0) {
          this.startRepeat(button);
        }
        break;
      case 'keydown': {
        const keyEvent = event as KeyboardEvent;
        if (keyEvent.key === 'Escape' && this.tip) this.hideTip();
        else if (button && keyEvent.key === ' ' && !keyEvent.repeat) {
          this.startRepeat(button);
        } else if (button && !this.openMenu && !this.confirming) {
          this.handleArrowKey(button, keyEvent);
        }
        break;
      }
      case 'keyup':
        if ((event as KeyboardEvent).key === ' ') this.repeating?.stop();
        break;
      case 'contextmenu':
        if (this.repeating) event.preventDefault();
        break;
    }
  };

  // Clicks before the buttons see them: safety, read-only, repeat and confirm.
  private readonly onCapture = (event: MouseEvent): void => {
    const button = this.buttonAt(event);
    if (!button) return;
    const stop = (): void => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    if (this.isLink(button) && !isSafeHref(button.getAttribute('href'))) {
      stop();
      return;
    }
    if (this.suppress === button && !this.ticking) {
      this.suppress = undefined;
      stop();
      return;
    }
    if (this.disabled || this.disabledByForm) {
      stop();
      return;
    }
    if (this.readOnly) {
      stop();
      this.emit('blocked', { ...this.detailOf(button), reason: 'readonly' });
      return;
    }
    if (this.isBlocked(button)) return;
    if (button.hasAttribute('confirm') && this.confirmed !== button) {
      stop();
      this.ask(button);
    }
  };

  // Confirm
  private ask(button: HTMLElement): void {
    if (this.confirming?.button === button) return;
    if (!this.emit('confirm', { state: 'ask', ...this.detailOf(button) }, { cancelable: true })) return;
    this.hideMenu();
    this.hideTip();
    this.confirmDisposer?.();
    const doc = this.ownerDocument;
    const outside = (event: Event): void => {
      if (!event.composedPath().includes(this)) this.cancelConfirm(false);
    };
    doc.addEventListener('pointerdown', outside, true);
    this.confirmDisposer = () => doc.removeEventListener('pointerdown', outside, true);
    this.confirming = {
      button,
      message: button.getAttribute('confirm')?.trim() || this.t('confirmQuestion'),
      accept: button.getAttribute('confirm-label')?.trim() || this.t('confirmYes'),
    };
    this.announce(
      this.localize.message('buttonGroupConfirmOpened', { message: this.confirming.message }),
      { level: 'verbose' },
    );
    this.focusConfirm = true;
  }

  private closeConfirm(): HTMLElement | undefined {
    this.confirmDisposer?.();
    this.confirmDisposer = undefined;
    const button = this.confirming?.button;
    this.confirming = null;
    return button;
  }

  private cancelConfirm(restoreFocus = true): void {
    const button = this.closeConfirm();
    if (!button) return;
    this.emit('confirm', { state: 'cancel', ...this.detailOf(button) });
    if (restoreFocus) this.focusButton(button);
  }

  private readonly onAccept = (): void => {
    const button = this.closeConfirm();
    if (!button) return;
    this.emit('confirm', { state: 'accept', ...this.detailOf(button) });
    this.confirmed = button;
    try {
      button.click();
    } finally {
      this.confirmed = undefined;
    }
    this.focusButton(button);
  };

  private readonly onConfirmKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    this.cancelConfirm();
  };

  // Standalone toggles
  private toggleOwn(button: HTMLElement, index: number, value: unknown): void {
    if (
      this.mode !== 'action' ||
      this.isLink(button) ||
      !button.hasAttribute('pressed') ||
      button.hasAttribute('data-war-group-pressed')
    ) {
      return;
    }
    const pressed = button.getAttribute('pressed') === 'false';
    if (this.emit('toggle', { value, index, button, pressed }, { cancelable: true })) {
      button.setAttribute('pressed', String(pressed));
    }
  }

  // Async actions
  private runHandler(button: HTMLElement, index: number, value: unknown): void {
    const handler = this.actionHandler;
    if (typeof handler !== 'function') {
      this.offerUndo(button);
      return;
    }
    if (this.pending.has(button)) return;
    button.removeAttribute('data-war-group-error');
    const controller = new AbortController();
    const work: { controller: AbortController; timer: unknown } = {
      controller,
      timer: undefined,
    };
    this.pending.set(button, work);
    const done = (status: ActionStatus, error?: unknown): void => {
      if (this.pending.get(button) !== work) return;
      this.pending.delete(button);
      this.activeClock.clearTimeout(work.timer);
      if (status === 'timeout') controller.abort();
      button.removeAttribute('loading');
      const failed = status === 'error' || status === 'timeout';
      this.mark(button, 'data-war-group-error', failed);
      if (failed) this.say(this.t('actionFailed', { label: this.text(button) }));
      this.emit('action-settled', {
        value,
        index,
        button,
        status,
        ...(failed ? { error } : {}),
      });
      if (status === 'success') this.offerUndo(button);
    };
    let result: unknown;
    try {
      result = handler({ value, index, button, signal: controller.signal });
    } catch (error) {
      done('error', error);
      return;
    }
    if (typeof (result as { then?: unknown } | null)?.then !== 'function') {
      done('success');
      return;
    }
    button.setAttribute('loading', '');
    this.say(this.t('actionBusy', { label: this.text(button) }));
    if (this.actionTimeout > 0) {
      work.timer = this.activeClock.setTimeout(
        () => done('timeout', new Error('timeout')),
        this.actionTimeout,
      );
    }
    Promise.resolve(result).then(
      () => done('success'),
      (error: unknown) => done('error', error),
    );
  }

  // Undo
  private offerUndo(button: HTMLElement): void {
    if (!button.hasAttribute('undo')) return;
    this.expireUndo('replaced');
    const message =
      button.getAttribute('undo')?.trim() ||
      this.t('undoDone', { label: this.text(button) });
    this.undoing = { button, message };
    this.announce(message, { level: 'verbose' });
    this.startUndo();
  }

  private startUndo(): void {
    this.activeClock.clearTimeout(this.undoTimer);
    this.undoTimer = this.activeClock.setTimeout(
      () => this.expireUndo('timeout'),
      this.undoDuration,
    );
  }

  private expireUndo(reason: 'timeout' | 'replaced' | 'dismissed'): void {
    this.activeClock.clearTimeout(this.undoTimer);
    const offer = this.undoing;
    if (!offer) return;
    this.undoing = null;
    this.emit('undo-expire', { ...this.detailOf(offer.button), reason });
  }

  private readonly onUndo = (): void => {
    const offer = this.undoing;
    if (!offer) return;
    this.activeClock.clearTimeout(this.undoTimer);
    this.undoing = null;
    this.emit('undo', this.detailOf(offer.button));
    this.focusButton(offer.button);
  };

  private readonly onUndoKey = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.undoing) return;
    event.preventDefault();
    event.stopPropagation();
    const { button } = this.undoing;
    this.expireUndo('dismissed');
    this.focusButton(button);
  };

  // Press and hold
  private startRepeat(button: HTMLElement): void {
    this.repeating?.stop();
    if (
      !button.hasAttribute('repeat') ||
      button.hasAttribute('confirm') ||
      this.isLink(button) ||
      this.readOnly ||
      this.disabled ||
      this.isBlocked(button)
    ) {
      return;
    }
    const view = this.ownerDocument.defaultView;
    const reduced = !this.animated || this.prefersReducedMotion(view);
    const timing = repeatTiming(this.repeatDelay, this.repeatInterval, reduced);
    const doc = this.ownerDocument;
    const state: NonNullable<typeof this.repeating> = {
      button,
      count: 0,
      timer: undefined,
      stop: () => {
        this.activeClock.clearTimeout(state.timer);
        doc.removeEventListener('pointerup', state.stop, true);
        doc.removeEventListener('pointercancel', state.stop, true);
        if (this.repeating === state) this.repeating = undefined;
        // The click that ends a hold arrives right after; clear the guard after it.
        this.activeClock.setTimeout(() => {
          if (this.suppress === button) this.suppress = undefined;
        }, 0);
      },
    };
    const tick = (): void => {
      if (!this.isConnected || this.isBlocked(button) || state.count >= MAX_REPEATS) {
        state.stop();
        return;
      }
      state.count++;
      this.suppress = button;
      this.emit('repeat', { ...this.detailOf(button), count: state.count });
      this.ticking = true;
      try {
        button.click();
      } finally {
        this.ticking = false;
      }
      state.timer = this.activeClock.setTimeout(tick, timing.interval);
    };
    this.repeating = state;
    doc.addEventListener('pointerup', state.stop, true);
    doc.addEventListener('pointercancel', state.stop, true);
    state.timer = this.activeClock.setTimeout(tick, timing.delay);
  }

  private hasUserButtons(): boolean {
    return [...this.children].some(
      (child) =>
        child.localName === 'war-button' &&
        !child.hasAttribute('slot') &&
        !child.hasAttribute('data-war-group-option'),
    );
  }

  private patternMessages() {
    const loc = this.localize;
    return {
      bold: loc.message('buttonGroupBold'),
      italic: loc.message('buttonGroupItalic'),
      underline: loc.message('buttonGroupUnderline'),
      list: loc.message('buttonGroupViewList'),
      grid: loc.message('buttonGroupViewGrid'),
      pagerPrevious: loc.message('pagerPrevious'),
      pagerNext: loc.message('pagerNext'),
      pagerPage: (p: number, c: number) =>
        loc.message('pagerPage', { page: p, count: c }),
      rangeDay: loc.message('buttonGroupRangeDay'),
      rangeWeek: loc.message('buttonGroupRangeWeek'),
      rangeMonth: loc.message('buttonGroupRangeMonth'),
      rangeCustom: loc.message('buttonGroupRangeCustom'),
    };
  }

  private syncManagedOptions(): void {
    const msgs = this.patternMessages();
    let rawOptions: readonly WarButtonGroupOption[] | undefined = this.options;
    let isPager = false;

    if (rawOptions === undefined && this.pattern !== 'none' && !this.hasUserButtons()) {
      if (this.pattern === 'format') rawOptions = defaultFormatOptions(msgs);
      else if (this.pattern === 'segmented') rawOptions = defaultSegmentedOptions(msgs);
      else if (this.pattern === 'range') rawOptions = defaultRangeOptions(msgs);
      else if (this.pattern === 'pager') isPager = true;
    } else if (this.pattern === 'pager' && rawOptions === undefined && !this.hasUserButtons()) {
      isPager = true;
    }

    this.mutatingOptions = true;
    try {
      if (isPager) {
        const pagerItems = buildPagerItems(
          this.page,
          this.totalPages,
          this.siblingCount,
          msgs,
        );
        const normalized = normalizeOptions(
          pagerItems.map((item, idx) => ({
            value:
              item.kind === 'page'
                ? item.page
                : `__${item.kind}_${idx}`,
            label: item.label,
            disabled: item.disabled,
            ariaCurrent: item.current ? 'page' : undefined,
            data: item,
          })),
        );
        const nodes = reconcileOptionButtons(this, normalized, this.optionData);
        nodes.forEach((node, idx) => {
          const item = pagerItems[idx]!;
          node.setAttribute('data-war-group-pager-nav', item.kind);
          if (item.page !== undefined) {
            node.setAttribute('data-war-group-page', String(item.page));
          } else {
            node.removeAttribute('data-war-group-page');
          }
          if (item.kind !== 'page' && item.kind !== 'ellipsis') {
            node.setAttribute('label', item.ariaLabel);
          } else if (item.kind === 'page') {
            node.setAttribute('label', item.ariaLabel);
          }
        });
      } else if (rawOptions !== undefined) {
        const normalized = normalizeOptions(rawOptions, this.optionFields);
        for (const entry of normalized) {
          if (entry.duplicate) {
            devWarn(
              'war-button-group',
              `duplicate option value "${serialize(entry.value)}" in options.`,
              WarButtonGroup.development || isDevMode(),
            );
          }
        }
        reconcileOptionButtons(this, normalized, this.optionData);
      } else {
        for (const el of this.querySelectorAll(':scope > war-button[data-war-group-option]')) {
          el.remove();
        }
      }
      this.observer?.takeRecords();
    } finally {
      this.mutatingOptions = false;
    }
  }

  private restorePersisted(): void {
    if (this.persistedLoaded) return;
    const key = this.persistKey?.trim();
    if (!key || this.persistStorage === 'none') return;
    this.persistedLoaded = true;
    const storage = resolveStorage(this.persistStorage, this.ownerDocument.defaultView);
    const saved = readPersistedChoice(storage, key);
    if (!saved) {
      this.emit('button-group-persist', { action: 'load', key, ok: false });
      return;
    }
    if (this.mode !== 'action' && !this.controlled && saved.values.length > 0) {
      const valid = effective(saved.values, this.buttonValues(), this.limits().max);
      if (valid.length > 0) this.setSelection(valid);
    }
    if (this.pattern === 'pager' && typeof saved.page === 'number') {
      this.page = clampPage(saved.page, this.totalPages);
      this.setSelection([this.page]);
    }
    if (saved.splitValue !== undefined && this.splitItems.length > 0) {
      const match = this.splitItems.find((item) => sameValue(item.value, saved.splitValue));
      if (match) this.applySplitRemember(match, false);
    }
    this.emit('button-group-persist', { action: 'load', key, ok: true });
  }

  private savePersisted(): void {
    const key = this.persistKey?.trim();
    if (!key || this.persistStorage === 'none') return;
    const storage = resolveStorage(this.persistStorage, this.ownerDocument.defaultView);
    const ok = writePersistedChoice(storage, key, {
      v: 1,
      mode: this.mode,
      values: this.current(),
      ...(this.splitRemembered ? { splitValue: this.splitRemembered.value } : {}),
      ...(this.pattern === 'pager' ? { page: this.page } : {}),
    });
    this.emit('button-group-persist', { action: 'save', key, ok });
  }

  private syncRangeValidity(): void {
    const range = this.selectedRange;
    this.rangeInvalid = Boolean(range && range.preset !== null && !range.valid);
    for (const button of this.buttons()) {
      const custom = sameValue(this.buttonValue(button), 'custom');
      this.mark(button, 'data-war-group-error', custom && this.rangeInvalid);
    }
  }

  private emitRangeChange(activeValue: unknown): void {
    const preset = typeof activeValue === 'string' ? activeValue : null;
    const button = this.buttons().find((b) => sameValue(this.buttonValue(b), activeValue));
    const resolved = resolveDateRange(
      preset,
      this.rangeStart,
      this.rangeEnd,
      undefined,
      this.localize.locale,
      button ? this.optionData.get(button) : undefined,
    );
    this.rangeInvalid = resolved.preset !== null && !resolved.valid;
    this.emit('button-group-range-change', {
      preset: resolved.preset,
      start: resolved.start,
      end: resolved.end,
      valid: resolved.valid,
      data: resolved.data,
    });
  }

  private goToPage(nextRaw: number, source: 'pointer' | 'keyboard' | 'api'): boolean {
    if (this.disabled || this.disabledByForm || this.readOnly || this.totalPages <= 0) {
      return false;
    }
    const previousPage = this.page;
    const next = clampPage(nextRaw, this.totalPages);
    if (next === previousPage) return false;
    this.page = next;
    this.setSelection([next]);
    this.savePersisted();
    this.emit('button-group-page-change', {
      page: next,
      previousPage,
      totalPages: this.totalPages,
    });
    this.emitInteraction('page', next, next - 1, source);
    return true;
  }

  private applySplitRemember(item: WarButtonGroupSplitItem, persist: boolean): void {
    this.splitRemembered = item;
    const primary = this.buttons()[0];
    if (primary && this.splitRemember) {
      if (!this.splitPrimaryOriginal) {
        this.splitPrimaryOriginal = {
          value: this.buttonValue(primary),
          label: this.text(primary),
        };
      }
      (primary as HTMLElement & { value?: unknown }).value = item.value;
      if (
        typeof item.value === 'string' ||
        typeof item.value === 'number' ||
        typeof item.value === 'boolean'
      ) {
        primary.setAttribute('value', String(item.value));
      }
      primary.textContent = item.label;
    }
    if (persist) this.savePersisted();
  }

  private chooseSplitItem(item: WarButtonGroupSplitItem): void {
    if (item.disabled || this.disabled || this.readOnly) return;
    this.hideMenu();
    if (this.splitRemember) this.applySplitRemember(item, true);
    this.emit('button-group-split-select', {
      value: item.value,
      label: item.label,
      remembered: this.splitRemember,
    });
    this.emitInteraction('split', item.value, 0, 'pointer');
    this.focusElement(this.trigger('menu') ?? this.buttons()[0]);
  }

  private evaluateToolbarCollapse(width: number): void {
    if (!this.toolbar || width <= 0) return;
    const parent = this.parentElement;
    const siblings = parent
      ? [...parent.children].filter(
          (el): el is WarButtonGroup =>
            el.localName === 'war-button-group' && el.hasAttribute('toolbar'),
        )
      : [this];
    const groups = siblings.length > 1 ? siblings : [this];

    const metrics: ToolbarGroupMetric[] = groups.map((group, idx) => ({
      id: group.id || `group-${idx}`,
      width: group.getBoundingClientRect().width || group.buttons().length * 64 || 120,
      priority: group.toolbarPriority,
    }));

    const available =
      groups.length > 1 && parent
        ? parent.getBoundingClientRect().width || width
        : width;

    const states = evaluateToolbarGroups(metrics, available, this.toolbarRules);
    const myId = this.id || `group-${groups.indexOf(this)}`;
    const nextState = states.get(myId) ?? 'expanded';
    const collapsedGroups = [...states.entries()]
      .filter(([, s]) => s !== 'expanded')
      .map(([id]) => id);

    if (nextState !== this.toolbarState) {
      this.toolbarState = nextState;
      this.setAttribute('data-toolbar-state', nextState);
      if (nextState === 'collapsed' && this.overflow === 'none') {
        this.overflow = 'menu';
      }
      this.emit('button-group-toolbar-collapse', {
        state: nextState,
        collapsedGroups,
        availableWidth: available,
      });
    }
  }

  private rovingElements(): HTMLElement[] {
    const items: HTMLElement[] = [...this.visibleButtons()];
    for (const kind of this.trailing) {
      const el =
        kind === 'clear'
          ? this.shadowRoot?.querySelector<HTMLElement>('.trigger[data-kind="clear"]')
          : this.trigger(kind);
      if (el && !el.hasAttribute('data-idle')) items.push(el);
    }
    return items;
  }

  private isElementDisabled(el: HTMLElement): boolean {
    return (
      this.disabled ||
      this.disabledByForm ||
      el.hasAttribute('disabled') ||
      (el as HTMLButtonElement).disabled === true
    );
  }

  private focusElement(el: HTMLElement | null | undefined, options?: FocusOptions): void {
    if (!el) return;
    if (el.localName === 'war-button') {
      el.shadowRoot?.querySelector<HTMLElement>('[part="base"]')?.focus(options);
    } else {
      el.focus(options);
    }
  }

  private syncRoving(): void {
    const items = this.rovingElements();
    if (!this.isRoving) {
      for (const el of this.buttons()) {
        el.shadowRoot
          ?.querySelector<HTMLElement>('[part="base"]')
          ?.removeAttribute('tabindex');
      }
      return;
    }
    const enabled = items
      .map((el, i) => (this.isElementDisabled(el) ? -1 : i))
      .filter((i) => i >= 0);
    if (enabled.length === 0) return;
    if (!enabled.includes(this.rovingIndex)) {
      this.rovingIndex = enabled[0]!;
    }
    items.forEach((el, index) => {
      const value = index === this.rovingIndex ? '0' : '-1';
      if (el.localName === 'war-button') {
        const apply = (): void => {
          el.shadowRoot
            ?.querySelector<HTMLElement>('[part="base"]')
            ?.setAttribute('tabindex', value);
        };
        apply();
        const updatable = el as HTMLElement & { updateComplete?: Promise<boolean> };
        if (updatable.updateComplete) void updatable.updateComplete.then(apply);
      } else {
        el.setAttribute('tabindex', value);
      }
    });
  }

  private emitInteraction(
    kind: WarButtonGroupInteractionKind,
    value: unknown,
    index: number,
    source: 'pointer' | 'keyboard' | 'api',
    redacted = false,
  ): void {
    if (!this.interaction || this.disabled || this.disabledByForm || this.readOnly) {
      return;
    }
    this.emit(
      'button-group-interaction',
      createInteractionPayload({
        kind,
        value,
        values: this.current(),
        index,
        pattern: this.pattern,
        mode: this.mode,
        source,
        redacted,
      }),
    );
  }

  private readonly onGroupKeyDown = (event: KeyboardEvent): void => {
    if (this.disabled || this.disabledByForm || this.openMenu || isImeEvent(event)) {
      return;
    }
    const path = event.composedPath();
    const rawTarget = path[0];
    if (
      rawTarget instanceof HTMLElement &&
      (rawTarget.matches('input, textarea, select') || rawTarget.isContentEditable)
    ) {
      return;
    }

    // Alt+ArrowDown on primary button opens split menu when available.
    if (
      event.altKey &&
      event.key === 'ArrowDown' &&
      this.hasMenuTrigger &&
      this.splitMenu
    ) {
      event.preventDefault();
      this.focusOnOpen = 'first';
      if (!this.showMenu('menu')) this.focusOnOpen = false;
      return;
    }

    // 1. Check shortcuts before roving/typeahead so bound shortcuts don't conflict.
    if (this.isShortcutsEnabled) {
      const buttons = this.visibleButtons();
      const mapEntries =
        this.shortcuts && typeof this.shortcuts === 'object'
          ? Object.entries(this.shortcuts)
          : [];
      for (const [combo, targetValue] of mapEntries) {
        const parsed = parseShortcutCombo(combo);
        if (!parsed || !matchesShortcutEvent(parsed, event)) continue;
        const idx = buttons.findIndex(
          (b) => !this.isBlocked(b) && sameValue(this.buttonValue(b), targetValue),
        );
        const btn = buttons[idx];
        if (btn) {
          event.preventDefault();
          this.triggerShortcutButton(btn, idx, combo, event.key, 'shortcut');
          return;
        }
      }
      for (let i = 0; i < buttons.length; i++) {
        const btn = buttons[i]!;
        const combo = btn.getAttribute('shortcut');
        const parsed = parseShortcutCombo(combo);
        if (!parsed || this.isBlocked(btn) || !matchesShortcutEvent(parsed, event)) {
          continue;
        }
        event.preventDefault();
        this.triggerShortcutButton(btn, i, combo!, event.key, 'shortcut');
        return;
      }
    }

    // 2. Roving arrow/Home/End navigation.
    if (this.isRoving) {
      const items = this.rovingElements();
      const currentIdx = items.findIndex((el) => path.includes(el));
      const activeIdx = currentIdx >= 0 ? currentIdx : this.rovingIndex;
      const next = nextRovingIndex(
        items.map((el) => ({ disabled: this.isElementDisabled(el) })),
        activeIdx,
        event.key,
        this.axis,
        this.textDirection,
        this.rovingWrap,
      );
      if (next >= 0) {
        event.preventDefault();
        this.rovingIndex = next;
        this.syncRoving();
        const target = items[next]!;
        this.focusElement(target);
        const value =
          target.localName === 'war-button' ? this.buttonValue(target) : null;
        this.emit('button-group-roving-change', {
          index: next,
          value,
          total: items.length,
        });
        this.emitInteraction('roving', value, next, 'keyboard');
        return;
      }
    }

    // 3. Printable-key typeahead (no Ctrl/Meta/Alt modifiers).
    if (
      this.isShortcutsEnabled &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      event.key.length === 1 &&
      event.key !== ' '
    ) {
      const buttons = this.visibleButtons();
      const currentIdx = buttons.findIndex((b) => path.includes(b));
      this.typeaheadQuery += event.key;
      clearTimeout(this.typeaheadTimer);
      this.typeaheadTimer = setTimeout(() => {
        this.typeaheadQuery = '';
      }, 500);
      const matchIdx = findTypeaheadMatch(
        buttons.map((b) => ({
          label: this.text(b),
          disabled: this.isElementDisabled(b),
        })),
        this.typeaheadQuery,
        currentIdx >= 0 ? currentIdx : this.rovingIndex,
      );
      if (matchIdx >= 0) {
        event.preventDefault();
        const btn = buttons[matchIdx]!;
        if (this.isRoving) {
          const rovingIdx = this.rovingElements().indexOf(btn);
          if (rovingIdx >= 0) {
            this.rovingIndex = rovingIdx;
            this.syncRoving();
          }
        }
        this.focusElement(btn);
        const value = this.buttonValue(btn);
        this.emit('button-group-shortcut', {
          key: event.key,
          combo: this.typeaheadQuery,
          value,
          index: matchIdx,
          kind: 'typeahead',
        });
        this.emitInteraction('typeahead', value, matchIdx, 'keyboard');
      }
    }
  };

  private triggerShortcutButton(
    button: HTMLElement,
    index: number,
    combo: string,
    key: string,
    kind: 'shortcut' | 'typeahead',
  ): void {
    const value = this.buttonValue(button);
    this.emit('button-group-shortcut', { key, combo, value, index, kind });
    this.emitInteraction('shortcut', value, index, 'keyboard');
    if (this.readOnly) {
      this.emit('blocked', { ...this.detailOf(button), reason: 'readonly' });
      return;
    }
    button.click();
  }

  private readonly onMenuSlot = (): void => {
    this.contentVersion++;
    if (!this.hasMenuTrigger && this.openMenu === 'menu') this.hideMenu();
  };

  private readonly onContent = (): void => {
    this.contentVersion++;
  };

  private handleArrowKey(button: HTMLElement, event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const enabled = this.visibleButtons().filter(
      (item) => !item.hasAttribute('disabled') && !item.hasAttribute('loading'),
    );
    if (enabled.length <= 1) return;
    const at = enabled.indexOf(button);
    if (at < 0) return;
    const rtl = this.resolvedDirection === 'rtl';
    const verticalFlow =
      this.axis === 'y' || this.writingMode !== 'horizontal-tb';
    let targetIndex: number | undefined;
    if (event.key === 'Home') targetIndex = 0;
    else if (event.key === 'End') targetIndex = enabled.length - 1;
    else if (verticalFlow) {
      if (event.key === 'ArrowDown') targetIndex = (at + 1) % enabled.length;
      else if (event.key === 'ArrowUp') {
        targetIndex = (at - 1 + enabled.length) % enabled.length;
      }
    } else {
      if (event.key === 'ArrowRight') {
        targetIndex = (at + (rtl ? -1 : 1) + enabled.length) % enabled.length;
      } else if (event.key === 'ArrowLeft') {
        targetIndex = (at + (rtl ? 1 : -1) + enabled.length) % enabled.length;
      }
    }
    if (targetIndex === undefined) return;
    event.preventDefault();
    this.focusButton(enabled[targetIndex]!);
  }

  private text(button: HTMLElement): string {
    return (
      this.originalLabelAttr.get(button) ||
      button.getAttribute('label')?.trim() ||
      this.originalText.get(button) ||
      this.ownText(button)
    );
  }

  /** Text of a button without the badge and hidden hints the group adds. */
  private ownText(button: HTMLElement): string {
    let out = '';
    for (const node of button.childNodes) {
      if (node instanceof Element && node.matches(GENERATED)) continue;
      out += node.textContent ?? '';
    }
    return out.trim();
  }

  private renderTrigger(
    kind: WarButtonGroupMenu,
    position: string,
    separate: boolean,
    idle: boolean,
  ) {
    const name =
      (kind === 'menu' ? this.menuLabel : this.overflowLabel)?.trim() ||
      this.tRaw('moreActions');
    const open = this.openMenu === kind;
    return html`<button
      class="trigger"
      part="trigger button"
      type="button"
      data-kind=${kind}
      data-position=${position}
      ?data-separator=${separate}
      ?data-idle=${idle}
      aria-label=${name}
      ?disabled=${this.disabled}
      aria-haspopup="menu"
      aria-expanded=${String(open)}
      aria-controls="panel-${kind}"
      tabindex=${ifDefined(idle ? -1 : undefined)}
      @click=${this.onTriggerClick}
      @keydown=${this.onTriggerKey}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        ${kind === 'menu'
          ? html`<path d="M4 6l4 4 4-4"></path>`
          : html`<path d="M3 8h.01M8 8h.01M13 8h.01" stroke-linecap="round"></path>`}
      </svg>
    </button>`;
  }

  // ---- Reliability, performance, testing & diagnostics (A09) ----

  private get activeClock(): WarButtonGroupClock {
    return this.clock ?? systemButtonGroupClock;
  }

  private get effectiveBudget(): number {
    const n = Number(this.renderBudget);
    return Number.isFinite(n) && n > 0
      ? n
      : DEFAULT_BUTTON_GROUP_RENDER_BUDGET_MS;
  }

  /** True when animation is disabled via `animated="false"` or `prefers-reduced-motion: reduce`. */
  get isMotionReduced(): boolean {
    if (!this.animated) return true;
    return (
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches ?? false
    );
  }

  /** Render timing metrics against `renderBudget`. */
  get perf(): WarButtonGroupPerf {
    return {
      renders: this.renderCount,
      lastMs: this.lastRenderMs,
      maxMs: this.maxRenderMs,
      averageMs: this.renderCount > 0 ? this.totalRenderMs / this.renderCount : 0,
      budgetMs: this.effectiveBudget,
      overBudget: this.overBudgetCount,
      layoutReads: this.layoutReadCount,
    };
  }

  /** Current error captured by the local error boundary, if any. */
  get errorState(): WarButtonGroupErrorState | undefined {
    return this.errorInfo ? { ...this.errorInfo } : undefined;
  }

  /** Recent events recorded when `WarButtonGroup.testHooks` is enabled. */
  get eventLog(): readonly WarButtonGroupLogEntry[] {
    return warButtonGroupTestHooks.enabled ? this.eventsRing.entries : [];
  }

  /** Whether incremental updates are currently paused. */
  get paused(): boolean {
    return this.isPaused;
  }

  /** Registered lazy features and their loading states. */
  get featureList(): WarButtonGroupFeature[] {
    return [...this.features.entries()].map(([name, info]) => ({
      name,
      state: info.state,
      loads: info.loads,
    }));
  }

  /** Current health / data state of the group. */
  get health(): WarButtonGroupHealth {
    if (this.errorInfo) return 'error';
    if (this.invalid) return 'invalid';
    if (this.loading) return 'loading';
    if (this.buttons().length === 0) return 'empty';
    if (this.partial) return 'partial';
    return 'ready';
  }

  /** Whether the button list is currently summarised by `maxPoints`. */
  get summarised(): boolean {
    const buttons = this.buttons();
    return this.maxPoints > 0 && buttons.length > this.maxPoints;
  }

  private windowedButtons(buttons: readonly HTMLElement[]) {
    return windowButtonGroupItems(buttons, {
      maxPoints: this.maxPoints,
      offset: this.windowOffset,
      method: this.windowing ? 'window' : this.sampling,
      locale: this.effectiveLocale,
    });
  }

  private recordRender(): void {
    const elapsed = Math.max(0, this.activeClock.now() - this.renderStart);
    this.renderCount += 1;
    this.lastRenderMs = elapsed;
    if (elapsed > this.maxRenderMs) this.maxRenderMs = elapsed;
    this.totalRenderMs += elapsed;
    if (elapsed > this.effectiveBudget) {
      this.overBudgetCount += 1;
      this.recordWarning(
        `render took ${elapsed.toFixed(2)} ms (budget ${this.effectiveBudget} ms)`,
      );
    }
  }

  private recordWarning(message: string): void {
    if (!WarButtonGroup.diagnosticsEnabled) return;
    this.warningsRing.push(message);
  }

  private releaseObservers(): void {
    this.resizeUnsub?.();
    this.resizeUnsub = undefined;
    this.visibilityUnsub?.();
    this.visibilityUnsub = undefined;
  }

  private syncObservers(): void {
    this.releaseObservers();
    if (!this.isConnected) return;
    if (this.resizeMode !== 'none') {
      this.resizeUnsub = observeButtonGroupSize(this, ({ width, height }) => {
        if (width === 0 && height === 0) return;
        if (
          this.lastObservedSize &&
          this.lastObservedSize.width === width &&
          this.lastObservedSize.height === height
        ) {
          return;
        }
        this.lastObservedSize = { width, height };
        if (this.resizeMode === 'adapt' && this.minSize > 0) {
          const nextCompact = width < this.minSize;
          if (nextCompact !== this.compact) this.compact = nextCompact;
        } else if (this.compact) {
          this.compact = false;
        }
        this.measure(width);
      });
    }
    if (this.lazyParts && !this.partsReady) {
      this.visibilityUnsub = observeButtonGroupVisibility(this, (visible) => {
        if (!visible) return;
        this.partsReady = true;
        this.visibilityUnsub?.();
        this.visibilityUnsub = undefined;
      });
    } else if (!this.lazyParts) {
      this.partsReady = true;
    }
  }

  private restoreFocusIfInside(): void {
    const active = this.ownerDocument.activeElement;
    if (
      active &&
      (active === this || this.contains(active) || this.shadowRoot?.contains(active)) &&
      this.focusReturn?.isConnected
    ) {
      this.focusReturn.focus();
    }
  }

  private applyButtonFormatter(button: HTMLElement): void {
    const formatter = this.buttonFormatter;
    if (typeof formatter !== 'function') return;
    const raw = this.text(button);
    try {
      const formatted = String(formatter(button, raw));
      this.lastGoodLabels.set(button, formatted);
      if (button.getAttribute('label') !== formatted) {
        button.setAttribute('label', formatted);
      }
    } catch (error) {
      const lastGood = this.lastGoodLabels.get(button);
      if (lastGood !== undefined && button.getAttribute('label') !== lastGood) {
        button.setAttribute('label', lastGood);
      }
      this.captureError('formatter', error, true);
    }
  }

  /** Captures a fault into the local error boundary and emits `war-button-group-error`. */
  reportError(source: string, error: unknown, recoverable = true): void {
    this.captureError(source, error, recoverable);
  }

  private captureError(
    source: string,
    error: unknown,
    recoverable: boolean,
  ): void {
    const message =
      error instanceof Error
        ? error.message
        : typeof error === 'string'
          ? error
          : 'Unknown error';
    const count = (this.errorInfo?.count ?? 0) + 1;
    this.errorInfo = { source, message, count };
    this.recordWarning(`error (${source}): ${message}`);
    this.emit('button-group-error', {
      source,
      message,
      error,
      recoverable,
    });
  }

  /** Clears the current error boundary state and schedules a recovery render. */
  retry(): boolean {
    if (!this.errorInfo) return false;
    this.errorInfo = undefined;
    this.requestUpdate();
    return true;
  }

  /** Pauses rendering; intermediate property updates coalesce until `resume()`. */
  pause(): void {
    this.isPaused = true;
  }

  /** Resumes rendering and flushes any coalesced updates in a single frame. */
  resume(): void {
    if (!this.isPaused) return;
    this.isPaused = false;
    if (this.pendingWhilePaused) {
      this.pendingWhilePaused = false;
      this.requestUpdate();
    }
  }

  /** Applies whitelisted property updates incrementally without recreating DOM elements. */
  async updateData(patch: Record<string, unknown>): Promise<boolean> {
    const allowed = new Set([
      'label',
      'mode',
      'value',
      'values',
      'orientation',
      'disabled',
      'readOnly',
      'loading',
      'partial',
      'invalid',
      'maxPoints',
      'sampling',
      'windowing',
      'windowOffset',
      'animated',
      'emptyContent',
      'partialContent',
      'invalidContent',
      'fixedLocale',
      'renderBudget',
      'minSize',
      'resizeMode',
    ]);
    for (const [key, value] of Object.entries(patch)) {
      if (allowed.has(key)) {
        (this as unknown as Record<string, unknown>)[key] = value;
      }
    }
    return this.updateComplete;
  }

  /** Releases all timers, observers, buffers and removes the element cleanly. Idempotent. */
  destroy(): void {
    this.restoreFocusIfInside();
    this.stopAll();
    this.releaseObservers();
    this.eventsRing.clear();
    this.warningsRing.clear();
    this.remove();
  }

  /** Registers a lazily loaded optional feature (such as export or editor). */
  registerFeature(name: string, loader: () => Promise<unknown>): void {
    this.features.set(name, { loader, state: 'idle', loads: 0 });
  }

  /** Loads a registered feature once on demand, showing a polite placeholder while loading. */
  async loadFeature(name: string): Promise<boolean> {
    const entry = this.features.get(name);
    if (!entry) return false;
    if (entry.state === 'ready') return true;
    if (entry.pending) return entry.pending;
    entry.state = 'loading';
    entry.loads += 1;
    this.loadingFeature = name;
    const promise = Promise.resolve()
      .then(() => entry.loader())
      .then(
        (result) => {
          entry.result = result;
          entry.state = 'ready';
          entry.pending = undefined;
          if (this.loadingFeature === name) this.loadingFeature = null;
          this.requestUpdate();
          return true;
        },
        (error: unknown) => {
          entry.state = 'failed';
          entry.pending = undefined;
          if (this.loadingFeature === name) this.loadingFeature = null;
          this.captureError(`feature:${name}`, error, true);
          return false;
        },
      );
    entry.pending = promise;
    return promise;
  }

  /** Returns the loaded module/value of a lazily loaded feature, if ready. */
  getFeatureResult(name: string): unknown {
    return this.features.get(name)?.result;
  }

  /** Complete plain-object state snapshot for unit and end-to-end tests. */
  getState(): WarButtonGroupSnapshot {
    return {
      health: this.health,
      label: this.label,
      mode: this.mode,
      orientation: this.orientation,
      buttonCount: this.buttons().length,
      visibleCount: this.visibleButtons().length,
      selectedValues: this.selectedValues,
      disabled: this.disabled,
      readOnly: this.readOnly,
      loading: this.loading,
      invalid: this.invalid,
      partial: this.partial,
      paused: this.isPaused,
      summarised: this.summarised,
      compact: this.compact,
      partsReady: this.partsReady,
      connected: this.isConnected,
      openMenu: this.openMenu,
      tooltipOpen: this.tip !== null,
      locale: this.effectiveLocale,
      direction: this.direction,
      error: this.errorState,
      features: this.featureList,
      perf: this.perf,
    };
  }

  /** Returns local-only diagnostics; off by default in production and never transmitted. */
  diagnostics(options: { emit?: boolean } = {}): WarButtonGroupDiagnostics {
    const enabled = WarButtonGroup.diagnosticsEnabled;
    const report: WarButtonGroupDiagnostics = {
      perf: this.perf,
      events: this.eventLog,
      warnings: enabled ? this.warningsRing.entries : [],
      state: this.getState(),
      localOnly: true,
      enabled,
    };
    if (enabled && options.emit) {
      this.emit('button-group-diagnostics', report);
    }
    return report;
  }

  private stateGuidance(): string {
    if (this.health === 'invalid') {
      return this.invalidContent.trim() || 'Invalid button group state';
    }
    if (this.health === 'empty') {
      return this.emptyContent.trim();
    }
    if (this.health === 'partial') {
      return this.partialContent.trim() || 'Partial data loaded';
    }
    return '';
  }

  override render() {
    const allButtons = this.buttons();
    const windowResult = this.windowedButtons(allButtons);
    const visible = this.visibleButtons().length;
    const isEmpty = this.buttons().filter((button) => !button.hidden).length === 0;
    const trailing = this.trailing;
    const positions = positionsFor(visible + trailing.length).slice(visible);
    const showOverflow = trailing.includes('overflow');
    const hasHeader = this.hasHeaderContent;
    const hasLabel = this.label.trim() !== '' || hasHeader;
    const hasCaption = this.querySelector(':scope > [slot="caption"]') !== null;
    const gap = this.gap ?? 'sm';
    const externalName = hasLabel
      ? this.pseudoLocale
        ? this.label
        : undefined
      : (this.accessibleName || undefined);
    const displayLabel = this.pseudoLocale ? toPseudoLocale(this.label) : this.label;
    const direction = this.resolvedDirection;
    const locale = this.effectiveLocale;
    const externalDesc = resolveExternalIds(
      this.ownerDocument,
      this.getAttribute('aria-describedby'),
    );
    const showTextAlt = this.textAlternative !== 'hidden';
    const textAlt = showTextAlt ? this.describe() : '';
    const groupRole = this.getAttribute('role') === 'toolbar' ? 'toolbar' : 'group';
    const separateTrigger = this.separator === 'all' && visible > 0;
    const place = (kind: 'overflow' | 'menu' | 'clear'): string =>
      positions[trailing.indexOf(kind)] ?? 'last';
    const selecting = this.mode !== 'action';
    const rawReason = this.disabled ? (this.disabledReason?.trim() ?? '') : '';
    const reason = rawReason && this.pseudoLocale ? toPseudoLocale(rawReason) : rawReason;
    const guidance = this.stateGuidance();
    const describedby = [
      hasCaption ? 'caption' : '',
      reason ? 'reason' : '',
      this.readOnly ? 'readonly-note' : '',
      externalDesc ? 'host-description' : '',
      showTextAlt ? 'text-alternative' : '',
    ]
      .filter(Boolean)
      .join(' ');
    const groupStyle = this.nonce
      ? nothing
      : `--war-group-gap: ${gap === 'none' ? '0' : `var(--war-space-${gap})`}`;
    const isLoading =
      this.loading ||
      this.pending.size > 0 ||
      this.buttons().some((button) => button.hasAttribute('loading'));
    return html`<div
      class="wrap"
      dir=${direction}
      lang=${locale}
      data-writing-mode=${this.writingMode}
      data-testid=${ifDefined(warButtonGroupTestHooks.testId('base'))}
      @focusout=${this.onFocusOut}
    >
      <div part="header" ?hidden=${!hasLabel}>
        ${hasLabel
          ? html`<span
              part="label"
              id="label"
              dir=${ifDefined(this.bidi === 'none' ? undefined : 'auto')}
              data-bidi=${this.bidi}
              data-testid=${ifDefined(warButtonGroupTestHooks.testId('label'))}
              aria-hidden=${ifDefined(this.pseudoLocale ? 'true' : undefined)}
              ?data-hidden=${this.hideLabel}
              >${hasHeader
                ? html`<slot name="header" @slotchange=${this.onContent}></slot>`
                : displayLabel}</span
            >`
          : html`<slot name="header" @slotchange=${this.onContent}></slot>`}
      </div>
      <div
        part="group"
        role=${this.toolbar || this.isRoving ? 'toolbar' : groupRole}
        dir=${direction}
        data-testid=${ifDefined(warButtonGroupTestHooks.testId('group'))}
        aria-orientation=${ifDefined(
          this.toolbar || this.isRoving ? this.orientation : undefined,
        )}
        aria-labelledby=${ifDefined(hasLabel && !this.pseudoLocale ? 'label' : undefined)}
        aria-label=${ifDefined(externalName)}
        aria-describedby=${ifDefined(describedby || undefined)}
        aria-description=${ifDefined(this.describe() || undefined)}
        aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}
        aria-invalid=${ifDefined(this.rangeInvalid || this.invalid ? 'true' : undefined)}
        aria-busy=${ifDefined(isLoading ? 'true' : undefined)}
        data-readonly=${ifDefined(this.readOnly ? '' : undefined)}
        data-label-overflow=${this.labelOverflow}
        data-axis=${this.axis}
        data-pattern=${ifDefined(this.pattern === 'none' ? undefined : this.pattern)}
        data-gap=${gap}
        data-select=${ifDefined(selecting ? this.mode : undefined)}
        data-indicator=${this.indicator}
        ?data-slider=${this.mode === 'single' && this.indicator === 'slider'}
        ?data-attached=${this.joined}
        ?data-wrap=${this.wrapping}
        ?data-equal=${this.equalWidth}
        ?data-block=${this.block}
        ?data-truncate=${this.block || this.equalWidth || this.labelOverflow === 'ellipsis'}
        style=${groupStyle}
      >
        ${this.partsReady && this.mode === 'single' && this.indicator === 'slider'
          ? html`<span part="indicator" aria-hidden="true" data-empty></span>`
          : nothing}
        <slot @slotchange=${this.onContent}></slot>
        ${separateTrigger && trailing.length > 0
          ? html`<span part="separator" aria-hidden="true"></span>`
          : nothing}
        ${this.overflow === 'menu'
          ? this.renderTrigger(
              'overflow',
              showOverflow ? place('overflow') : 'last',
              separateTrigger && showOverflow,
              !showOverflow,
            )
          : nothing}
        ${this.hasMenuTrigger
          ? this.renderTrigger(
              'menu',
              place('menu'),
              separateTrigger,
              false,
            )
          : nothing}
        ${trailing.includes('clear')
          ? html`<button
              class="trigger"
              part="trigger clear button"
              type="button"
              data-kind="clear"
              data-position=${place('clear')}
              data-testid=${ifDefined(warButtonGroupTestHooks.testId('clear'))}
              ?data-separator=${separateTrigger}
              aria-label=${this.tRaw('clearSelection')}
              ?disabled=${this.disabled || this.readOnly}
              @click=${this.onClear}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M4 4l8 8M12 4l-8 8" stroke-linecap="round"></path>
              </svg>
            </button>`
          : nothing}
      </div>
      <div
        part="empty"
        role="status"
        dir=${ifDefined(this.bidi === 'none' ? undefined : 'auto')}
        data-bidi=${this.bidi}
        ?hidden=${!isEmpty || this.hasMenuContent}
      ><slot name="empty" @slotchange=${this.onContent}>${this.t('buttonGroupEmpty')}</slot></div>
      ${windowResult.summarised
        ? html`<span
            part="summary"
            role="status"
            data-summarised
            data-testid=${ifDefined(warButtonGroupTestHooks.testId('summary'))}
            >${windowResult.summaryText}</span
          >`
        : nothing}
      ${guidance
        ? html`<span
            part="state-message"
            role="status"
            aria-live="polite"
            data-testid=${ifDefined(warButtonGroupTestHooks.testId('stateMessage'))}
            >${guidance}</span
          >`
        : nothing}
      ${this.loadingFeature
        ? html`<span
            part="feature-placeholder"
            role="status"
            aria-live="polite"
            data-testid=${ifDefined(warButtonGroupTestHooks.testId('featurePlaceholder'))}
            >Loading ${this.loadingFeature}…</span
          >`
        : nothing}
      ${this.errorInfo
        ? html`<div
            part="error"
            role="alert"
            data-testid=${ifDefined(warButtonGroupTestHooks.testId('error'))}
          >
            <span>${this.errorInfo.message}</span>
            <button
              class="confirm-action"
              part="retry"
              type="button"
              data-testid=${ifDefined(warButtonGroupTestHooks.testId('retry'))}
              @click=${() => this.retry()}
            >
              Retry
            </button>
          </div>`
        : nothing}
      <span
        part="caption"
        id="caption"
        data-bidi=${this.bidi}
        data-testid=${ifDefined(warButtonGroupTestHooks.testId('caption'))}
        ?hidden=${!hasCaption}
        ><slot name="caption" @slotchange=${this.onContent}></slot
      ></span>
      <span part="reason" id="reason" data-bidi=${this.bidi} ?hidden=${!reason}>${reason}</span>
      <span id="readonly-note" class="sr-only" ?hidden=${!this.readOnly}
        >${this.tRaw('readOnly')}</span
      >
      <span id="locale-status" class="sr-only" role="status" aria-live="off"
        ></span
      >
      ${this.partsReady
        ? html`<span
            part="tooltip"
            id="tooltip"
            role="tooltip"
            data-testid=${ifDefined(warButtonGroupTestHooks.testId('tooltip'))}
            ?hidden=${!this.tip}
            @pointerleave=${this.onTipLeave}
            ><slot name="tooltip" @slotchange=${this.onContent}>${this.tip?.text ?? ''}</slot></span
          >`
        : nothing}
      ${this.confirming
        ? html`<div
            part="confirm"
            role="alertdialog"
            aria-labelledby="confirm-message"
            data-mode=${this.confirmMode}
            @keydown=${this.onConfirmKey}
          >
            <span id="confirm-message">${this.confirming.message}</span>
            <button
              class="confirm-action"
              part="confirm-accept button"
              type="button"
              data-primary
              @click=${this.onAccept}
            >
              ${this.confirming.accept}
            </button>
            <button
              class="confirm-action"
              part="confirm-cancel button"
              type="button"
              data-cancel
              @click=${() => this.cancelConfirm()}
            >
              ${this.t('confirmNo')}
            </button>
          </div>`
        : nothing}
      <div
        part="undo"
        role="status"
        aria-live="off"
        ?data-empty=${!this.undoing}
        @mouseenter=${() => this.activeClock.clearTimeout(this.undoTimer)}
        @focusin=${() => this.activeClock.clearTimeout(this.undoTimer)}
        @mouseleave=${() => this.undoing && this.startUndo()}
        @focusout=${() => this.undoing && this.startUndo()}
        @keydown=${this.onUndoKey}
      >
        ${this.undoing
          ? html`<span>${this.undoing.message}</span
              ><button
                class="confirm-action"
                part="undo-button button"
                type="button"
                @click=${this.onUndo}
              >
                ${this.t('undoAction')}
              </button>`
          : nothing}
      </div>
      <span
        part="feedback"
        role="status"
        aria-live="off"
        data-testid=${ifDefined(warButtonGroupTestHooks.testId('feedback'))}
        ?data-empty=${!this.feedback}
        >${this.feedback}</span
      >
      <span id="host-description" class="sr-only" ?hidden=${!externalDesc}>${externalDesc}</span>
      ${showTextAlt
        ? html`<div
            part="text-alternative"
            id="text-alternative"
            ?data-sr-only=${this.textAlternative === 'sr-only'}
          >
            ${textAlt}
          </div>`
        : nothing}
      <span part="live-region" role="status" aria-live="polite" aria-atomic="true"
        >${this.liveMessage}</span
      >
      ${this.partsReady
        ? html`<div
              part="panel"
              id="panel-overflow"
              data-kind="overflow"
              role="menu"
              aria-label=${this.overflowLabel?.trim() || this.tRaw('moreActions')}
              ?hidden=${this.openMenu !== 'overflow'}
            >
              ${this.buttons()
                .filter((button) => this.overflowed.has(button))
                .map(
                  (button, index, list) => html`<button
                    class="item"
                    part="menu-item button"
                    role="menuitem"
                    type="button"
                    tabindex="-1"
                    aria-posinset=${String(index + 1)}
                    aria-setsize=${String(list.length)}
                    dir=${ifDefined(this.bidi === 'none' ? undefined : 'auto')}
                    data-bidi=${this.bidi}
                    aria-disabled=${String(
                      button.hasAttribute('disabled') ||
                        button.hasAttribute('soft-disabled') ||
                        button.hasAttribute('loading'),
                    )}
                    @click=${() => this.activate(button)}
                  >
                    ${this.pseudoLocale ? toPseudoLocale(this.text(button)) : this.text(button)}
                  </button>`,
                )}
            </div>
            <div
              part="panel"
              id="panel-menu"
              data-kind="menu"
              role=${ifDefined(this.splitItems.length > 0 ? 'menu' : undefined)}
              aria-label=${ifDefined(
                this.splitItems.length > 0
                  ? this.menuLabel?.trim() || this.tRaw('moreActions')
                  : undefined,
              )}
              ?hidden=${this.openMenu !== 'menu'}
            >
              ${this.splitItems.map(
                (item) => html`<button
                  class="item"
                  role="menuitem"
                  type="button"
                  tabindex="-1"
                  aria-disabled=${String(Boolean(item.disabled))}
                  @click=${() => this.chooseSplitItem(item)}
                >
                  ${item.label}
                </button>`,
              )}
              <slot name="menu" @slotchange=${this.onMenuSlot}></slot>
            </div>`
        : nothing}
    </div>`;
  }

  // ---- Accessibility (keyboard, screen reader, text alternative, motion, change summary) ----

  /** Computed accessible name from `label`, `aria-label`, `aria-labelledby`, or `title`. */
  get accessibleName(): string {
    return (
      this.label.trim() ||
      this.getAttribute('aria-label')?.trim() ||
      resolveExternalIds(this.ownerDocument, this.getAttribute('aria-labelledby')) ||
      this.getAttribute('title')?.trim() ||
      ''
    );
  }

  /** Documented keyboard shortcuts for the group's current configuration. */
  get keymap(): readonly ButtonGroupKeyBinding[] {
    const buttons = this.buttons();
    return getKeymap(
      {
        orientation: this.axis === 'y' ? 'vertical' : 'horizontal',
        hasMenu: this.hasMenuContent || this.overflow === 'menu',
        hasTooltip: buttons.some((button) => button.hasAttribute('tooltip')),
        hasRepeat: buttons.some((button) => button.hasAttribute('repeat')),
      },
      this.a11yMessages(),
    );
  }

  /** Documented pointer-free alternatives for all interactions. */
  get keyboardAlternatives(): readonly ButtonGroupPointerAlternative[] {
    const buttons = this.buttons();
    return getKeyboardAlternatives({
      hasTooltip: buttons.some((button) => button.hasAttribute('tooltip')) || this.iconOnly,
      hasRepeat: buttons.some((button) => button.hasAttribute('repeat')),
      hasMenu: this.hasMenuContent || this.overflow === 'menu',
      hasConfirm: buttons.some((button) => button.hasAttribute('confirm')),
    });
  }

  /** Concise summary of changes since the baseline or last `describeChanges()` call. */
  get changeSummary(): string {
    const current = this.captureA11ySnapshot();
    const base = this.baselineSnapshot ?? current;
    return computeChangeSummary(base, current, this.a11yMessages());
  }

  /** Returns a readable text description of all buttons and the current selection state. */
  describe(format: ButtonGroupTextFormat = 'summary'): string {
    return describeSnapshot(this.captureA11ySnapshot(), format, this.a11yMessages());
  }

  /** Computes and returns what changed since the last summary, optionally announcing it politely. */
  describeChanges(announce = true): string {
    const current = this.captureA11ySnapshot();
    const base = this.baselineSnapshot ?? current;
    const summary = computeChangeSummary(base, current, this.a11yMessages());
    this.baselineSnapshot = current;
    if (announce) this.announce(summary, { level: 'minimal' });
    this.emit('button-group-change-summary', { summary });
    return summary;
  }

  /** Queues a polite screen-reader announcement, grouping rapid bursts into one message. */
  announce(
    message: string,
    options: { immediate?: boolean; level?: 'minimal' | 'normal' | 'verbose' } = {},
  ): void {
    const text = message.trim();
    if (!text || this.announceLevel === 'off') return;
    const level = options.level ?? 'normal';
    const rank = { off: 0, minimal: 1, normal: 2, verbose: 3 } as const;
    if (rank[level] > rank[this.announceLevel]) return;
    if (!this.announcementQueue.includes(text)) {
      this.announcementQueue.push(text);
    }
    if (options.immediate) {
      clearTimeout(this.announcementTimer);
      this.flushAnnouncements();
      return;
    }
    clearTimeout(this.announcementTimer);
    this.announcementTimer = setTimeout(() => this.flushAnnouncements(), 150);
  }

  private flushAnnouncements(): void {
    this.announcementTimer = undefined;
    if (this.announcementQueue.length === 0) return;
    const message = this.announcementQueue.join('. ');
    this.announcementQueue = [];
    this.liveMessage = message;
    this.emit('button-group-announce', { message, level: this.announceLevel });
  }

  private prefersReducedMotion(view: (Window & typeof globalThis) | null): boolean {
    if (this.motion === 'reduce') return true;
    if (this.motion === 'full') return false;
    return view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  private a11yMessages(): Partial<ButtonGroupA11yMessages> {
    return {
      noButtons: this.localize.message('buttonGroupNoButtons'),
      noneSelected: this.localize.message('buttonGroupNoneSelected'),
      readOnly: this.localize.message('readOnly'),
      noChanges: this.localize.message('buttonGroupNoChanges'),
      nowDisabled: this.localize.message('buttonGroupNowDisabled'),
      nowEnabled: this.localize.message('buttonGroupNowEnabled'),
      keyNext: this.localize.message('buttonGroupKeyNext'),
      keyPrev: this.localize.message('buttonGroupKeyPrev'),
      keyFirst: this.localize.message('buttonGroupKeyFirst'),
      keyLast: this.localize.message('buttonGroupKeyLast'),
      keyActivate: this.localize.message('buttonGroupKeyActivate'),
      keyDismiss: this.localize.message('buttonGroupKeyDismiss'),
      keyOpenMenu: this.localize.message('buttonGroupKeyOpenMenu'),
      keyShowTooltip: this.localize.message('buttonGroupKeyShowTooltip'),
    };
  }

  private captureA11ySnapshot(): ButtonGroupA11ySnapshot {
    const visible = this.visibleButtons();
    const picked = this.mode === 'action' ? [] : this.current();
    return {
      label: this.accessibleName,
      mode: this.mode,
      disabled: this.disabled || this.disabledByForm,
      readOnly: this.readOnly,
      items: visible.map((button, index) => {
        const value = this.buttonValue(button);
        const pressedAttr = button.getAttribute('pressed');
        return {
          label: this.text(button),
          value: serialize(value),
          selected:
            this.mode !== 'action' &&
            !this.isLink(button) &&
            picked.some((item) => sameValue(item, value)),
          ...(this.mode === 'action' && pressedAttr !== null
            ? { pressed: pressedAttr !== 'false' }
            : {}),
          disabled: this.disabled || this.disabledByForm || button.hasAttribute('disabled') || button.hasAttribute('soft-disabled'),
          loading: this.loading || button.hasAttribute('loading'),
          badge: this.formatBadge(button),
          position: index + 1,
          size: visible.length,
          section: button.hasAttribute('data-group-section'),
        };
      }),
    };
  }

  private focusableTargets(): HTMLElement[] {
    const groupDisabled = this.disabled || this.disabledByForm;
    const buttons = this.visibleButtons().filter(
      (button) => !groupDisabled && !button.hasAttribute('disabled'),
    );
    const triggers = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>('.trigger:not([data-idle]):not(:disabled)') ?? []),
    ];
    return [...buttons, ...triggers];
  }

  private recoverFocusIfLost(buttons: HTMLElement[], visible: HTMLElement[]): void {
    const prev = this.lastFocusedButton;
    if (!prev || !this.lastTrackedButtons.includes(prev)) return;
    const stillFocusable =
      buttons.includes(prev) &&
      visible.includes(prev) &&
      !this.disabled &&
      !this.disabledByForm &&
      !prev.hasAttribute('disabled');
    if (stillFocusable) return;
    const active = this.ownerDocument.activeElement;
    const focusWasInside = active === prev || active === this.ownerDocument.body || active === null;
    if (!focusWasInside) return;
    const oldIndex = this.lastTrackedButtons.indexOf(prev);
    const targets = this.focusableTargets();
    if (targets.length === 0) {
      this.lastFocusedButton = undefined;
      return;
    }
    const candidate = targets[Math.min(oldIndex, targets.length - 1)] ?? targets[0]!;
    this.lastFocusedButton = candidate;
    if (candidate.localName === 'war-button') this.focusButton(candidate);
    else candidate.focus();
  }

  private announceMembershipDelta(buttons: HTMLElement[]): void {
    const added = buttons.filter((button) => !this.lastTrackedButtons.includes(button));
    const removed = this.lastTrackedButtons.filter((button) => !buttons.includes(button));
    if (added.length === 0 && removed.length === 0) return;
    if (buttons.length === 0 && removed.length > 0) {
      this.announce(this.localize.message('buttonGroupAllRemoved'), { level: 'normal' });
      return;
    }
    if (added.length > 0) {
      const names = added.map((b) => this.text(b)).filter(Boolean);
      this.announce(
        added.length <= 3 && names.length > 0
          ? this.localize.message('buttonGroupAddedButtons', { items: names.join(', ') })
          : this.localize.message('buttonGroupAddedCount', { n: added.length }),
        { level: 'normal' },
      );
    }
    if (removed.length > 0) {
      const names = removed.map((b) => this.text(b)).filter(Boolean);
      this.announce(
        removed.length <= 3 && names.length > 0
          ? this.localize.message('buttonGroupRemovedButtons', { items: names.join(', ') })
          : this.localize.message('buttonGroupRemovedCount', { n: removed.length }),
        { level: 'normal' },
      );
    }
  }

  private readonly onTipLeave = (event: PointerEvent): void => {
    const next = event.relatedTarget;
    if (next instanceof Node && this.tipButton?.contains(next)) return;
    this.hideTip();
  };

  private readonly onGroupKey = (event: KeyboardEvent): void => {
    if (this.openMenu) return;
    const command = resolveGroupKey(event, {
      axis: this.axis,
      rtl: this.direction === 'rtl' || this.localize.direction === 'rtl',
    });
    if (!command) return;
    const path = event.composedPath();
    const targets = this.focusableTargets();
    const currentIndex = targets.findIndex((target) => path.includes(target));
    if (currentIndex < 0 && command !== 'dismiss') return;

    if (command === 'dismiss') {
      if (this.tip) {
        this.hideTip();
        this.emit('button-group-key', { key: event.key, action: 'dismiss' });
      }
      return;
    }
    if (command === 'tooltip') {
      const current = targets[currentIndex];
      if (current?.localName === 'war-button' && current.hasAttribute('tooltip')) {
        event.preventDefault();
        this.scheduleTip(current, 0);
        this.emit('button-group-key', { key: event.key, action: 'tooltip', button: current });
      }
      return;
    }
    if (targets.length === 0) return;
    event.preventDefault();
    let nextIndex = currentIndex;
    if (command === 'next') nextIndex = (currentIndex + 1) % targets.length;
    else if (command === 'prev') nextIndex = (currentIndex - 1 + targets.length) % targets.length;
    else if (command === 'first') nextIndex = 0;
    else if (command === 'last') nextIndex = targets.length - 1;
    const nextTarget = targets[nextIndex];
    if (!nextTarget) return;
    if (nextTarget.localName === 'war-button') {
      this.lastFocusedButton = nextTarget;
      this.focusButton(nextTarget);
    } else {
      nextTarget.focus();
    }
    this.emit('button-group-key', {
      key: event.key,
      action: command,
      ...(nextTarget.localName === 'war-button' ? { button: nextTarget } : {}),
    });
  };
}

defineWarElement('button-group', WarButtonGroup);
