import { registerMessages } from '../../base/messages.js';
import { en as buttonGroupEnglish } from '@warlockcode/warui-core/i18n/messages/button-group';
import {
  WAR_BUTTON_GROUP_REFERENCE_STATES,
  sharedButtonGroupObserverStats,
  warButtonGroupTestHooks,
} from './button-group-reliability.js';
import { BUTTON_GROUP_PROPERTIES } from './button-group-properties.js';
import { BUTTON_GROUP_FEATURES } from './button-group-features.js';
import { defineFeatures } from '../../base/features.js';
import type { CSSResultGroup } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { buttonGroupThemeStyles } from './button-group-theming.js';
import { BUTTON_GROUP_CORE_STYLES } from './button-group-styles-host-layout.js';
import { BUTTON_GROUP_LAYOUT_STYLES } from './button-group-styles-layout.js';
import { BUTTON_GROUP_STATES_STYLES } from './button-group-styles-states.js';
import { BUTTON_GROUP_CONTROLS_STYLES } from './button-group-styles-controls.js';
import { setMessages } from './button-group-locale-formatting.js';
import { buttonGroupMessages } from './button-group-constants.js';
import { render } from './button-group-render.js';
import { getButtonGroupHost } from './button-group-host.js';
import { defineWarElement } from '../../base/registration.js';
import { ButtonGroupAccessibilityBase } from './button-group-base-accessibility.js';

export type {
  WarButtonGroupLocaleChange,
  WarButtonGroupMenu,
  WarButtonGroupMenuToggle,
  WarButtonGroupOverflowChange,
  WarButtonGroupResponsiveChange,
  WarButtonGroupChangeSource,
  WarButtonGroupChange,
  WarButtonGroupAction,
  WarButtonGroupActionContext,
  WarButtonGroupActionSettled,
  WarButtonGroupLimit,
  WarButtonGroupAnnounce,
  WarButtonGroupKey,
  WarButtonGroupChangeSummary,
} from './button-group-types.js';

registerMessages('button-group', 'en', buttonGroupEnglish);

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
export class WarButtonGroup extends ButtonGroupAccessibilityBase {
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

  static override properties = BUTTON_GROUP_PROPERTIES;

  /** Loaded when one of their properties is set; `button-group/full` loads all. */
  static override features = defineFeatures(BUTTON_GROUP_FEATURES);

  static override styles: CSSResultGroup = [
    WarElement.styles,
    buttonGroupThemeStyles(),
    BUTTON_GROUP_CORE_STYLES,
    BUTTON_GROUP_LAYOUT_STYLES,
    BUTTON_GROUP_STATES_STYLES,
    BUTTON_GROUP_CONTROLS_STYLES,
  ];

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
    setMessages(getButtonGroupHost(this), catalog);
  }

  protected readonly features = new Map<
    string,
    {
      loader: () => Promise<unknown>;
      state: 'idle' | 'loading' | 'ready' | 'failed';
      loads: number;
      pending?: Promise<boolean>;
      result?: unknown;
    }
  >();

  override render() {
    return render(getButtonGroupHost(this));
  }
}

defineWarElement('button-group', WarButtonGroup);
