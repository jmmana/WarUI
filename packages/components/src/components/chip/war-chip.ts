import { type CSSResultGroup, type PropertyValues } from 'lit';
import { chipStyles } from './chip-styles.js';
import { defineWarElement } from '../../base/registration.js';
import {
  WAR_CHIP_REFERENCE_STATES,
  sharedChipObserverStats,
  warChipTestHooks,
  type WarChipReferenceState,
} from './chip-reliability.js';
import { en as chipEnglish } from '@warlockcode/warui-core/i18n/messages/chip';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { measureUpdate } from '../../base/reliability-kit.js';
import { chipMessages } from './chip-messages.js';
import { getWarChipHost } from './chip-host.js';
import { getChipClock, getChipBudget } from './chip-runtime.js';
import { setChipFault } from './chip-faults.js';
import { renderChip } from './chip-render.js';
import { syncChipConnection, closeChipConnection } from './chip-connection.js';
import { WarChipRuntimeApi } from './chip-runtime-api.js';

export { CHIP_KEYMAP } from './chip-keymap.js';
export { getChipSafeUrl as safeUrl } from './chip-url.js';
export type {
  WarChipKeyBinding,
  WarChipAnnounceLevel,
  WarChipTextAlternative,
  WarChipMotion,
  WarChipBidi,
  WarChipLocaleChange,
  WarChipVariant,
  WarChipSize,
  WarChipShape,
  WarChipStatus,
  WarChipTheme,
  WarChipDensity,
  WarChipState,
} from './chip-types.js';

registerMessages('chip', 'en', chipEnglish);

/**
 * Compact element for tags, filters, choices and entered values.
 * @tag war-chip
 * @attr {string} label - Visible text; truncated with an ellipsis and shown in full as a tooltip.
 * @attr {WarChipVariant} variant - `default | filter | choice | input | suggestion`; invalid values fall back to `default`.
 * @attr {WarChipSize} size - `sm | md | lg`; invalid values fall back to `md`.
 * @attr {WarTone} tone - Semantic colour role. Invalid values are ignored.
 * @attr {string} color - Custom CSS colour or gradient with automatic WCAG contrast checks. Unsafe or invalid values are rejected.
 * @attr {WarAppearance} appearance - `filled | outlined | soft`. Invalid values are ignored.
 * @attr {string} avatar - Image URL shown before the label (http, https or relative); falls back to the initial when it fails to load.
 * @attr {number} count - Non-negative integer shown after the label; invalid values are ignored.
 * @attr {number} count-max - Largest count shown in full (default 99); larger counts show `99+`.
 * @attr {boolean} clickable - Render as a button with hover, focus and pressed states.
 * @attr {string} href - Render a link. Unsafe URLs such as `javascript:` are ignored.
 * @attr {string} target - Link target context; `_blank` marks the link as external.
 * @attr {string} rel - Link relationship.
 * @attr {string} external-label - Screen-reader text appended to external links; overrides the translated `externalLink` message.
 * @attr {boolean} selectable - Toggle `selected` on activation (implied by `filter` and `choice`).
 * @attr {boolean} selected - Selected state.
 * @attr {boolean} required - A selected choice chip cannot be deselected by the user.
 * @attr {string} name - Group name; selecting a choice chip deselects the others with the same name (or its siblings when empty).
 * @attr {string} value - String key exposed in events and submitted by forms; defaults to the label. A number is converted to text; an object set through the property moves to `data` and the label is used as the key.
 * @prop {unknown} data - Any value (for example an object) carried by the chip and returned in event details as `data`. Not an attribute.
 * @attr {boolean} disable-empty - Disable the chip while its `count` is 0.
 * @attr {boolean} pinnable - Show a pin button; it emits `war-pin` and toggles `pinned`.
 * @attr {boolean} pinned - Pinned state of a pinnable chip.
 * @attr {string} pin-label - Accessible name prefix of the pin button (default `Pin`).
 * @attr {string} unpin-label - Accessible name prefix of the pin button while pinned (default `Unpin`).
 * @attr {boolean} menu - Show an actions button that opens the content of the `menu` slot. Without slotted content no button is shown.
 * @attr {string} menu-label - Accessible name prefix of the actions button (default `Actions`).
 * @attr {WarChipStatus} status - `active | success | pending | warning | failed | error | info | inactive`; shows a glyph and text besides the colour. Unknown values are ignored.
 * @attr {boolean} invalid - Marks an input chip as invalid.
 * @attr {string} pattern - Regular expression the value must match, else the chip is invalid. A malformed pattern is ignored.
 * @attr {string} remove-label - Accessible name prefix of the remove button; overrides the translated `remove` message.
 * @attr {boolean} removable - Show a remove button on any variant. After a non-cancelled `war-remove` the chip animates away and removes itself from the DOM (input chips only emit the event and leave removal to the app).
 * @attr {string} remove-keys - Comma separated `KeyboardEvent.key` values that request removal while the chip is focused (default `Backspace,Delete`). Keys are ignored while an IME composes. Focus moves to the next chip, else the previous one.
 * @attr {number} undo-window - Milliseconds during which a removal can be undone (default 0, no undo). The chip shows `<label> removed` with an Undo button, or Ctrl/Cmd+Z, until it expires.
 * @attr {string} undo-label - Text of the undo button (default `Undo`).
 * @attr {string} removed-label - Text shown after the label while a removal can be undone (default `removed`).
 * @attr {string} error - Validation message; marks the chip invalid and is shown as a tooltip and read by screen readers.
 * @attr {string} locale - BCP 47 locale for texts, numbers and direction; defaults to the `lang` of the chip or the page. Invalid values fall back to the page language. Changing it re-renders without losing state and fires `war-localechange`.
 * @attr {string} dir - Native `ltr | rtl | auto`; the layout mirrors with it. Without it the direction is inherited from the page, or derived from `locale` when that is set. `auto` follows the first strong letter of the label.
 * @attr {string} numbering-system - Numbering system of the displayed count, for example `arab` or `deva`. Unsupported values fall back to the locale default; the `count` value stays a plain number.
 * @attr {string} date - ISO date string or timestamp formatted in the active locale using `dateFormat`, `calendar` and `time-zone`.
 * @prop {Intl.DateTimeFormatOptions} dateFormat - Options passed to `Intl.DateTimeFormat` for `date`.
 * @attr {string} calendar - Calendar system for `date` (for example `gregory`, `hebrew`, `islamic`, `japanese`).
 * @attr {string} time-zone - IANA time zone for `date` (for example `UTC`, `America/Bogota`).
 * @attr {string} currency - ISO 4217 currency code to format `count` as currency (for example `USD`, `EUR`).
 * @attr {string} unit - Measurement unit to format `count` (for example `kilometer`, `kilogram`, `celsius`).
 * @attr {'metric' | 'imperial'} unit-system - Unit system (`metric | imperial`) for automatic unit conversion.
 * @attr {number} abbreviate - Maximum grapheme length for the displayed label; keeps the full label in tooltips and assistive text.
 * @attr {boolean} pseudo-locale - Renders accented, lengthened pseudo-localised text for layout and overflow testing.
 * @attr {'horizontal-tb' | 'vertical-rl' | 'vertical-lr'} writing-mode - Writing mode (`horizontal-tb | vertical-rl | vertical-lr`) for vertical and complex scripts.
 * @attr {WarChipBidi} bidi - `isolate | plaintext | none`. `isolate` (default) detects the direction of the label itself and isolates it from its surroundings; the text is never altered.
 * @prop {Intl.NumberFormatOptions} numberFormat - Options of the count formatting, for example `{ notation: 'compact' }`.
 * @prop {Record<string, Message>} messages - Message overrides for this chip, by key (`remove`, `externalLink`, `items`, `status*`). Plural templates use `{ type: 'plural', argument, variants }`; invalid templates are ignored.
 * @attr {boolean} disabled - Remove from the tab order and block activation.
 * @attr {boolean} readonly - Keep the chip focusable and readable but block activation, selection and removal.
 * @attr {string} reason - Why the chip is disabled or read-only; shown as a tooltip and read by screen readers.
 * @attr {WarChipShape} shape - `rounded | pill`; invalid values fall back to `rounded`.
 * @attr {string} aria-label - Explicit accessible name of the chip control; replaces the content-derived name.
 * @attr {string} aria-labelledby - IDs (in the same tree as the chip) whose text names the chip; wins over `aria-label`.
 * @attr {string} aria-describedby - IDs (in the same tree as the chip) whose text is added to the chip description.
 * @attr {WarChipAnnounceLevel} announce-level - `off | brief | verbose`; how much the chip announces through the shared polite live region (default `off`, because toggle state is already spoken on focus).
 * @attr {WarChipTextAlternative} text-alternative - `hidden | visible | assistive`; renders the full text form of the chip (see `describe()`), visibly or for assistive technology only, and links it by `aria-describedby`.
 * @attr {string} tooltip - Details shown on hover and focus, dismissible with Escape and kept open while hovered.
 * @attr {number} tooltip-delay - Delay in milliseconds before showing the tooltip on hover or focus (default 0, clamped to 0–5000).
 * @attr {boolean} show-on-focus - Show the tooltip on focus (default true; `show-on-focus="false"` turns it off).
 * @attr {boolean} show-on-hover - Show the tooltip on hover (default true; `show-on-hover="false"` turns it off).
 * @attr {WarChipMotion} motion - `auto | reduce | full`; `auto` follows `prefers-reduced-motion`.
 * @attr {boolean} touch-targets - Always give the chip and its remove button a 44 px target and let the label wrap, instead of only on coarse pointers.
 * @attr {WarChipTheme} theme - `light | dark | auto | high-contrast`. Sets `data-war-theme` on the chip so the WarUI theme tokens apply to it; `auto` follows the nearest theme region or the system. Invalid values are ignored.
 * @attr {WarChipDensity} density - `compact | normal | comfortable`. Sets `data-war-density` on the chip; independent of `size`. Without it the density is inherited from the page. Invalid values are ignored.
 * @attr {number} render-budget - Frame budget in milliseconds for one render (default `16`). Renders over this threshold are counted in `perf.overBudget`.
 * @attr {number} max-points - Counts above this threshold are summarised according to `sampling` (default `0`, off).
 * @attr {'cap' | 'compact' | 'round' | 'window'} sampling - How counts above `max-points` are summarised (`cap`, `compact`, `round`, `window`).
 * @attr {boolean} windowing - Use windowed summary format (`1–N / Total`) when summarising counts above `max-points`.
 * @attr {boolean} animated - Enables transitions and animations (default `true`; set `animated="false"` to disable). Respects `prefers-reduced-motion`.
 * @attr {boolean} paused - Suspends rendering while true; pending changes apply together on `resume()`.
 * @attr {boolean} lazy-parts - Defers heavy decorative shadow parts (avatar image, menu and tooltip popups) until the chip becomes visible via a shared `IntersectionObserver`.
 * @attr {boolean} lazy - Loads registered features only on first `loadFeature()` call (default `true`; `lazy="false"` loads immediately).
 * @attr {boolean} loading - Marks the chip in the loading data state with `aria-busy="true"`.
 * @attr {boolean} partial - Marks the chip in the partial-data state.
 * @attr {string} empty-content - Custom content shown when the chip has no label or content.
 * @attr {string} invalid-content - Custom guidance shown when the chip is in an invalid data state.
 * @attr {string} partial-content - Custom guidance shown when the chip has partial data.
 * @attr {'none' | 'observe' | 'adapt'} resize-mode - Container resize observation mode: `none` (default), `observe`, or `adapt` (hides non-essential detail below `min-size`).
 * @attr {number} min-size - Container width in pixels below which `resize-mode="adapt"` switches to compact layout.
 * @attr {string} fixed-locale - Deterministic BCP 47 locale that overrides `locale`, `lang` and page locale.
 * @slot - Rich content shown after the label.
 * @slot label - Replaces the label text; the label text stays when the slot is empty.
 * @slot icon - Leading icon.
 * @slot avatar - Leading avatar, replaces the `avatar` attribute.
 * @slot secondary - Secondary line of text.
 * @slot trailing - Trailing icon or content, shown before the count.
 * @slot menu - Menu items (for example buttons with `role="menuitem"` and a `data-action`) shown in a popup opened by the actions button.
 * @slot tooltip - Rich hover-card or tooltip content; replaces the plain `tooltip` text.
 * @fires {CustomEvent<{variant:string,value:string,data:unknown}>} war-click - Cancelable event before a chip is activated.
 * @fires {CustomEvent<{selected:boolean,value:string,data:unknown}>} war-change - Cancelable event before the selected state changes.
 * @fires {CustomEvent<{value:string,label:string,data:unknown}>} war-remove - Cancelable event when an input chip asks to be removed.
 * @fires {CustomEvent<{value:string,data:unknown}>} war-suggest - A suggestion chip was activated.
 * @fires {CustomEvent<{value:string,label:string,data:unknown,pinned:boolean}>} war-pin - Cancelable event before the pin button toggles `pinned`; `pinned` is the next state.
 * @fires {CustomEvent<{open:boolean}>} war-menu-toggle - The actions menu opened or closed.
 * @fires {CustomEvent<{action:string,value:string,data:unknown}>} war-menu-select - A menu item was chosen; `action` is its `data-action`, `value` attribute or text.
 * @fires {CustomEvent<{component:string,action:string,variant:string}>} war-interaction - Plain, content-free report of a user interaction (`click`, `select`, `deselect`, `remove`, `pin`, `unpin`, `menu-open`, `menu-select`) so the host can measure itself. The library sends nothing anywhere; disabled chips report nothing.
 * @fires {CustomEvent<{value:string,label:string}>} war-removed - A removable chip finished leaving the DOM (fired just before it is detached).
 * @fires {CustomEvent<{value:string,label:string}>} war-undo - A pending removal was undone.
 * @fires {CustomEvent<{locale:string,direction:string}>} war-localechange - The effective locale or direction changed; fired once per change after the chip re-rendered.
 * @fires {CustomEvent<{key:string,action:string,variant:string}>} war-key - A mapped key was handled (see `keymap`).
 * @fires {CustomEvent<{message:string}>} war-announce - A message was sent to the live region.
 * @fires {CustomEvent<{color:string}>} war-chip-color-invalid - An invalid or unsafe custom colour was rejected.
 * @fires {CustomEvent<{color:string,contrastRatio:number,passesAA:boolean}>} war-chip-color-contrast - The custom colour contrast ratio fell below WCAG AA (4.5:1).
 * @fires {CustomEvent<{open:boolean,placement:string}>} war-chip-tooltip-toggle - The tooltip or hover card opened or closed.
 * @fires {CustomEvent<{source:string,message:string,error:unknown,recoverable:boolean}>} war-chip-error - Contained runtime fault from a formatter, feature loader or render cycle.
 * @fires {CustomEvent<{perf:unknown,events:unknown,warnings:unknown,state:unknown,localOnly:boolean,enabled:boolean}>} war-chip-diagnostics - Local diagnostics snapshot emitted when explicitly requested with `diagnostics({ emit: true })`.
 * @csspart base - Chip container.
 * @csspart control - Native button, link or span.
 * @csspart check - Check mark of a filter chip.
 * @csspart status - Status glyph.
 * @csspart avatar - Leading avatar wrapper.
 * @csspart icon - Leading icon wrapper.
 * @csspart content - Label and secondary text.
 * @csspart label - Label text.
 * @csspart secondary - Secondary text.
 * @csspart trailing - Trailing content wrapper.
 * @csspart count - Count.
 * @csspart remove - Remove button.
 * @csspart undo - Undo button shown while a removal can be undone.
 * @csspart undo-text - Text shown while a removal can be undone.
 * @csspart tooltip - Tooltip bubble.
 * @csspart text-alternative - Text form of the chip.
 * @csspart pin - Pin button.
 * @csspart menu-button - Actions button.
 * @csspart menu - Popup holding the `menu` slot.
 * @csspart loading - Loading indicator.
 * @csspart state-message - Guidance text for empty, partial or invalid states.
 * @csspart retry - Recovery button shown when a contained error is active.
 * @csspart feature-placeholder - Polite placeholder shown while a lazy feature loads.
 * @cssprop --war-chip-background - Custom background.
 * @cssprop --war-chip-foreground - Custom foreground.
 * @cssprop --war-chip-border - Custom border color.
 * @cssprop --war-chip-max-inline-size - Maximum width before the label is truncated.
 * @cssprop --war-chip-radius - Corner radius (default `--war-radius-lg`).
 * @cssprop --war-chip-border-width - Border width (default `--war-border-width`).
 * @cssprop --war-chip-padding-inline - Inline padding of the control (default `--war-space-sm`).
 * @cssprop --war-chip-gap - Gap between the pieces of the chip (default `--war-space-xs`).
 * @cssprop --war-chip-min-block-size - Minimum block size (default from the density and size).
 * @cssprop --war-chip-shadow - Elevation shadow (default `--war-elevation-none`).
 * @cssprop --war-chip-font-family - Font family (default `--war-font-family`).
 * @cssprop --war-chip-font-size - Base font size before scaling (default `--war-font-size-sm`, `--war-font-size-md` for `lg`).
 * @cssprop --war-chip-font-weight - Font weight (default `--war-font-weight-normal`).
 * @cssprop --war-chip-font-scale - Unitless multiplier of the font size (default 1).
 * @cssprop --war-chip-line-height - Line height of chip text (default `--war-line-height-normal`), adaptable for tall scripts.
 * @cssprop --war-chip-number-variant - `font-variant-numeric` of the count (default `tabular-nums`).
 * @state selected - The chip is selected; also `data-state` token `selected`.
 * @state disabled - The chip or its group is disabled.
 * @state readonly - The chip or its group is read-only.
 * @state invalid - The chip is invalid.
 * @state empty - The chip has no label and no content.
 */
export class WarChip extends WarChipRuntimeApi {
  static development = false;
  /** Turns local-only diagnostics warnings on (`diagnostics()`). Off by default in production. */
  static diagnosticsEnabled = false;
  /** Exposes `data-testid` attributes and records `eventLog` when true; set false to strip test hooks in production. */
  static get testHooks(): boolean {
    return warChipTestHooks.enabled;
  }
  static set testHooks(value: boolean) {
    warChipTestHooks.enabled = value;
  }

  /** Loaded when one of their properties is set; `chip/full` loads all. */
  static override features = defineFeatures({
    removal: {
      props: { removable: false },
      load: () => import('./features/removal.js'),
    },
    tooltip: {
      props: { tooltip: undefined },
      load: () => import('./features/tooltip.js'),
    },
    announce: {
      props: { announceLevel: 'off' },
      load: () => import('./features/announce.js'),
    },
    observers: {
      props: { lazyParts: false, resizeMode: 'none' },
      load: () => import('./features/observers.js'),
    },
    menuPosition: {
      props: { menu: false },
      load: () => import('./features/menu-position.js'),
    },
  });

  static override styles: CSSResultGroup = chipStyles;
  private static readonly instances = new Set<WarChip>();

  /**
   * Replaces or adds the built-in texts of every chip for a language, for
   * example to translate the `remove` message. Invalid templates are skipped
   * and returned by key; missing keys keep falling back to English.
   */
  static setMessages(
    locale: string,
    catalog: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    const rejected = chipMessages.register(locale, catalog);
    for (const chip of WarChip.instances) chip.requestUpdate();
    return rejected;
  }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    if (WarChip.testHooks) {
      this.log.push({
        type: `war-${name}`,
        detail,
        at: getChipClock(getWarChipHost(this)).now(),
      });
    }
    return super.emit(name, detail, options);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    WarChip.instances.add(this);
    this.disposables.add(() => WarChip.instances.delete(this));
    syncChipConnection(getWarChipHost(this));
  }

  constructor() {
    super();
    try {
      this.internals = this.attachInternals();
    } catch {
      /* custom states are optional; `data-state` always works */
    }
  }

  override disconnectedCallback(): void {
    closeChipConnection(getWarChipHost(this));
    super.disconnectedCallback();
  }

  protected override update(changed: PropertyValues<this>): void {
    measureUpdate(
      getChipClock(getWarChipHost(this)),
      this.stats,
      getChipBudget(getWarChipHost(this)),
      () => super.update(changed),
      (error) => setChipFault(getWarChipHost(this), 'update', error),
    );
  }

  /** Counters of the shared resize and visibility observers across all chips. */
  static observerStats(): ReturnType<typeof sharedChipObserverStats> {
    return sharedChipObserverStats();
  }

  /** Reference states for visual regression and accessibility suites. */
  static get referenceStates(): readonly WarChipReferenceState[] {
    return WAR_CHIP_REFERENCE_STATES;
  }

  override render() {
    return renderChip(getWarChipHost(this));
  }
}

defineWarElement('chip', WarChip);
