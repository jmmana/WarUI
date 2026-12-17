import type * as Persistence from './features/persistence.js';
import type * as Conflict from './features/conflict.js';
import type * as Schedule from './features/schedule.js';
import { nothing, type CSSResultGroup, type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { toneStyles } from '../../base/variants.js';
import { serializeValue, type SwitchModel, type WarSwitchState } from './switch-state.js';
import type { WarSwitchAdapter } from './switch-adapters.js';
import { en as switchEnglish } from '@warlockcode/warui-core/i18n/messages/war-switch';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarSwitchCause, WarSwitchChangeDetail } from './switch-types.js';
import { optional } from './switch-constants.js';
import { getSwitchInternals } from './switch-internals.js';

import { getSwitchHost } from './switch-host.js';
import { SWITCH_PROPERTIES } from './switch-properties.js';
import { SWITCH_LAYOUT_STYLES } from './switch-styles-layout.js';
import { SWITCH_STATES_STYLES } from './switch-styles-states.js';
import { dirty, pristine, touched, form, labels, validity, validationMessage, willValidate, validate, checkValidity, reportValidity, setCustomValidity, formResetCallback, formDisabledCallback, formStateRestoreCallback, onInvalid, missing, message, showInvalid, syncForm } from './switch-form.js';
import { state, currentValue, effectivelyDisabled, model, button, mapped, applyPattern, lazyHidden, printText, differsFromDefault, bulkToggle, selectAll, clearAll, syncMaster } from './switch-value.js';
import { recordChange, verify, queue, flushQueue, apply, applyPreset, toggle, setChecked, reset, next, detail, commit } from './switch-toggle.js';
import { needsConfirm, gate, feedback, request, settle, answer } from './switch-confirmation.js';
import { exportState, importState, onOnline, history, undo, getStats, getState, historySummary } from './switch-persistence.js';
import { now, diagnostics, pause, resume, shouldUpdate, destroy, loadFeature, fail, failure, retry, eventLog, activeAdapter, toData, fromData } from './switch-diagnostics.js';
import { activeLocale, msg, setMessages, numberOptions, formattedValues, sortedLabels, rtl } from './switch-locale.js';
import { themeTokens, applyTheme, exportTokens, watchWidth, adoptFallback } from './switch-theme.js';
import { referencedText, accessibleName, stateText, describe, itemInfo, keyMap, keyboardAlternatives, announce, describeChanges, changeSummary, announceState } from './switch-accessibility.js';
import { focus, blur, onKeydown, onKeyup, onShortcut, onPointerdown, onPointermove, onPointerend, onClick, onBlur, onPromptKey } from './switch-interaction.js';
import { render } from './switch-render.js';

export type { WarSwitchCause, WarSwitchChangeDetail } from './switch-types.js';

registerMessages('war-switch', 'en', switchEnglish);

export type {
  WarSwitchResolveMode,
  WarSwitchState,
  WarSwitchStep,
} from './switch-state.js';

let bulk = false;

/**
 * A form-associated on/off switch with native-like semantics (`role="switch"`, `aria-checked`).
 *
 * User changes fire a cancelable `war-change` before they apply; programmatic calls (`toggle()`,
 * `setChecked()`, `reset()`) apply first and fire a non-cancelable `war-change` marked with its
 * `cause`. Assigning `checked` never fires an event.
 *
 * @tag war-switch
 * @attr {boolean} checked - Current state (property only after the user interacts).
 * @attr {boolean} default-checked - State restored by form reset.
 * @attr {boolean} indeterminate - Mixed state, exposed as `aria-checked="mixed"`.
 * @attr {boolean} tri-state - Clicks cycle through on, off and unset.
 * @attr {string} cycle - Cycle order such as `off on unset`.
 * @attr {'on'|'off'|'previous'} resolve-mode - What a click does to a mixed state.
 * @attr {string} value - Form value of the on state when `on-value` is not set.
 * @attr {string} on-value - Mapped value of the on state (any type as a property).
 * @attr {string} off-value - Mapped value of the off state; omitted means nothing is submitted.
 * @attr {string} unset-value - Mapped value of the mixed state.
 * @attr {string} name - Form field name.
 * @attr {boolean} disabled - Not focusable, not submitted.
 * @attr {boolean} readonly - Focusable but cannot be changed by the user.
 * @attr {string} reason - Why the switch is disabled or read-only.
 * @attr {boolean} show-reason - Shows the reason as visible text.
 * @attr {boolean} required - Must be on to be valid.
 * @attr {boolean} invalid - Forces the invalid look.
 * @attr {string} error - Custom error text (also a custom validity error).
 * @attr {'change'|'blur'|'submit'|'manual'} validate-on - When validation messages first appear.
 * @attr {boolean} controlled - The host owns `checked`; user changes only fire `war-change`.
 * @attr {string} group - Name of a shared value list.
 * @attr {string} group-label - Accessible description of the group.
 * @attr {'none'|'any'|'on'|'off'} confirm-change - Asks before user changes to that state.
 * @attr {string} confirm-message - Text of the confirmation prompt.
 * @attr {'sm'|'md'|'lg'} size - Control size.
 * @attr {'primary'|'neutral'|'success'|'warning'|'danger'|'info'} tone - Colour of the on state.
 * @attr {'off'|'state'|'verbose'} announce-level - How much is announced for changes.
 * @attr {boolean} text-alternative - Shows the text form of the state.
 * @attr {boolean} show-on-focus - Shows `tooltip` as visible content on focus and hover.
 * @attr {'auto'|'reduce'|'full'} motion - Overrides the reduced motion preference.
 * @attr {boolean} touch-targets - Enforces a 44px minimum target.
 * @fires {CustomEvent<{key:string;action:string}>} war-key - A mapped key was used.
 * @fires {CustomEvent<{message:string}>} war-announce - A (grouped) announcement was made.
 * @csspart text-alternative - Text form of the state.
 * @csspart tooltip - Focus and hover content.
 * @attr {'light'|'dark'|'auto'|'high-contrast'} theme - Theme of this switch; unset inherits.
 * @attr {string} brand - Brand colour as a hex string; builds a contrast-checked theme.
 * @attr {string} palette - Name of a colour palette for the on state.
 * @attr {number} font-scale - Multiplies the text size.
 * @attr {'boolean'|'number'|'yesno'|'onoff'} adapter - Data shape used by `toData()` and `fromData()`.
 * @attr {number} render-budget - Milliseconds one update may take.
 * @attr {number} max-points - Most history entries kept; older ones are summarised.
 * @attr {string} empty-content - Text used when no label is given.
 * @attr {'none'|'auto'} resize-mode - `auto` hides detail when narrower than `min-size`.
 * @attr {number} min-size - Width in pixels below which the switch is compact.
 * @attr {boolean} show-diagnostics - Shows render timings (off by default).
 * @fires {CustomEvent<{source:string;message:string;error:unknown}>} war-error - A hook or feature failed.
 * @fires {CustomEvent<{compact:boolean;width:number}>} war-resize - Compact mode changed.
 * @csspart error-state - Failure message with retry.
 * @csspart retry - Retry button.
 * @csspart diagnostics - Diagnostics panel.
 * @attr {number} count - A number shown next to the label, formatted for the locale.
 * @attr {string} numbering-system - Digit system such as `arab` or `thai`.
 * @attr {string} calendar - Calendar of dates such as `islamic` or `buddhist`.
 * @attr {'auto'|'ltr'|'rtl'} bidi - Direction of the isolated label.
 * @attr {number} amount - A currency or unit value shown next to the label.
 * @attr {string} currency - Currency code of `amount`.
 * @attr {string} unit - Unit of `amount` such as `kilometer`.
 * @attr {boolean} abbreviate - Uses compact notation.
 * @attr {boolean} pseudo-locale - Expands and marks translated text for layout testing.
 * @attr {'horizontal-tb'|'vertical-rl'|'vertical-lr'} writing-mode - Writing mode.
 * @attr {number} line-height - Line height of the texts.
 * @fires {CustomEvent<{locale:string}>} war-localechange - The `locale` changed.
 * @csspart meta - Formatted count and amount.
 * @slot description - Replaces the description text.
 * @slot help - Replaces the help text.
 * @slot - Label.
 * @fires {CustomEvent<{checked:boolean;indeterminate:boolean;state:'on'|'off'|'mixed';value:string;mapped:unknown;previousState:'on'|'off'|'mixed';cause:'pointer'|'keyboard'|'programmatic'|'reset'}>} war-change - Cancelable for user causes; carries the new state.
 * @fires {CustomEvent<{status:'requested'|'confirmed'|'canceled';checked:boolean;indeterminate:boolean}>} war-confirm - Confirmation prompt lifecycle.
 * @fires {CustomEvent<{group:string;values:string[];cause:'pointer'|'keyboard'|'programmatic'|'reset'}>} war-group-change - The value list of a group changed.
 * @csspart base - Native switch button.
 * @csspart track - Track.
 * @csspart thumb - Thumb.
 * @csspart label - Label wrapper.
 * @csspart reason - Visible reason.
 * @csspart error - Error text.
 * @csspart prompt - Confirmation prompt.
 * @csspart confirm - Confirm button.
 * @csspart cancel - Cancel button.
 * @cssprop --war-switch-track-off - Track colour when off.
 * @cssprop --war-switch-track-on - Track colour when on.
 * @cssprop --war-switch-thumb - Thumb colour.
 */
export class WarSwitch extends WarElement {
  static readonly formAssociated = true;

  static override shadowRootOptions = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override properties = SWITCH_PROPERTIES;

  /** Loaded when one of their properties is set; `switch/full` loads all. */
  static override features = defineFeatures({
    conflict: {
      props: { conflict: 'server' },
      load: () => import('./features/conflict.js'),
    },
    schedule: {
      props: { schedule: '' },
      load: () => import('./features/schedule.js'),
    },
    persistence: {
      props: {
        persistKey: '',
        syncTabs: false,
        conflictRule: 'stored',
        failSafe: '',
      },
      load: () => import('./features/persistence.js'),
    },
  });

  static override styles: CSSResultGroup = [
    WarElement.styles,
    toneStyles('switch'),
    SWITCH_LAYOUT_STYLES,
    SWITCH_STATES_STYLES,
  ];

  declare checked: boolean;

  declare defaultChecked: boolean | undefined;

  declare indeterminate: boolean;

  declare triState: boolean;

  declare cycle: string;

  declare resolveMode: 'on' | 'off' | 'previous';

  declare value: string;

  declare onValue: unknown;

  declare offValue: unknown;

  declare unsetValue: unknown;

  declare name: string;

  declare disabled: boolean;

  declare readOnly: boolean;

  declare reason: string;

  declare showReason: boolean;

  declare required: boolean;

  declare invalid: boolean;

  declare error: string;

  declare validateOn: 'change' | 'blur' | 'submit' | 'manual';

  declare controlled: boolean;

  declare group: string;

  declare groupLabel: string;

  declare confirmChange: 'none' | 'any' | 'on' | 'off';

  declare confirmMessage: string;

  declare confirmHandler:
    | ((detail: {
        checked: boolean;
        indeterminate: boolean;
        state: 'on' | 'off' | 'mixed';
      }) => boolean | Promise<boolean>)
    | undefined;

  /** Comma list of toggle keys: `space`, `enter`, `arrows`. */
  declare density: 'compact' | 'comfortable' | 'spacious';

  declare onLabel: string;

  declare offLabel: string;

  declare onIcon: string;

  declare offIcon: string;

  declare labelPosition: 'start' | 'end' | 'top' | 'bottom';

  declare description: string;

  declare color: string;

  declare shape: 'pill' | 'square' | 'rounded';

  declare thumbTemplate: ((state: string) => string) | undefined;

  declare loading: boolean;

  declare variant: 'switch' | 'row' | 'segmented' | 'cell';

  /** Two comma-separated option labels for the segmented variant (off, on). */
  declare options: string;

  declare animation: 'none' | 'slide' | 'fade';

  declare duration: number;

  declare tooltip: string;

  declare helpText: string;

  declare legend: string;

  declare master: boolean;

  declare dependsOn: string;

  declare exclusive: boolean;

  declare presets:
    | { [name: string]: { [member: string]: boolean } }
    | undefined;

  declare filter: string;

  declare showModified: boolean;

  declare modifiedLabel: string;

  declare locked: boolean;

  declare lockReason: string;

  declare schedule: string;

  declare autoOff: number;

  declare autosave: string;

  declare submitAs: 'mapped' | 'boolean' | 'onoff';

  declare pattern: '' | 'theme' | 'consent' | 'flags' | 'permissions' | 'device';

  declare conflict: 'server' | 'local' | 'ask';

  declare trackHistory: boolean;

  declare testing: boolean;

  declare persistKey: string;

  declare syncTabs: boolean;

  declare offlineQueue: boolean;

  declare optimistic: boolean;

  declare ssr: boolean;

  declare progressive: boolean;

  declare conflictRule: 'stored' | 'default' | 'newest';

  declare updatedAt: number;

  declare lazyParts: boolean;

  declare print: boolean;

  declare failSafe: '' | 'on' | 'off';

  declare timeZone: string;

  declare locale: string;

  declare private partsShown: boolean;

  declare keymap: string;

  declare enterToggles: boolean;

  declare draggable: boolean;

  declare flickVelocity: number;

  declare holdToToggle: boolean;

  declare holdDuration: number;

  declare debounce: number;

  declare lock: number;

  declare beforeChange:
    | ((detail: WarSwitchChangeDetail) => boolean | Promise<boolean>)
    | undefined;

  declare states: boolean;

  declare haptics: boolean;

  declare sound: boolean;

  declare shortcut: string;

  declare touchTarget: number;

  declare size: 'sm' | 'md' | 'lg';

  declare tone:
    'primary' | 'neutral' | 'success' | 'warning' | 'danger' | 'info';

  declare renderBudget: number;

  declare maxPoints: number;

  declare emptyContent: string;

  declare resizeMode: 'none' | 'auto';

  declare minSize: number;

  declare showDiagnostics: boolean;

  /** Replaces the system time, for deterministic tests. */
  declare clock: (() => number) | undefined;

  declare private errorState: string;

  declare adapter: 'boolean' | 'number' | 'yesno' | 'onoff';

  /** A custom adapter; wins over `adapter`. */
  declare customAdapter:
    | {
        toModel(data: unknown): boolean;
        fromModel(checked: boolean): unknown;
      }
    | undefined;

  /** Per-instance message overrides; missing keys use the catalog. */
  declare messages: { [key: string]: string } | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare count: number | undefined;

  /** Plural templates of `count`; `#` is the number. */
  declare countForms: { [category: string]: string } | undefined;

  declare dateFormat: Intl.DateTimeFormatOptions | undefined;

  declare calendar: string;

  declare numberingSystem: string;

  declare bidi: 'auto' | 'ltr' | 'rtl';

  declare amount: number | undefined;

  declare currency: string;

  declare unit: string;

  declare collator: Intl.CollatorOptions | undefined;

  declare abbreviate: boolean;

  declare pseudoLocale: boolean;

  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  declare lineHeight: number;

  declare theme: '' | 'light' | 'dark' | 'auto' | 'high-contrast';

  declare brand: string;

  declare palette: string;

  declare fontScale: number;

  declare tokens: { [name: string]: string } | undefined;

  declare announceLevel: 'off' | 'state' | 'verbose';

  declare textAlternative: boolean;

  declare showOnFocus: boolean;

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: boolean;

  declare private tooltipOpen: boolean;

  declare private formDisabled: boolean;

  declare private shown: boolean;

  declare private pending:
    (SwitchModel & { cause: WarSwitchCause }) | undefined;

  declare private announcement: string;

  readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private readonly i18n = new LocalizeController(this);

  /** Set while a saved state is applied; read by the persistence feature. */
  private restoring = false;

  static override get observedAttributes(): string[] {
    return [
      ...super.observedAttributes,
      'aria-label',
      'aria-labelledby',
      'aria-describedby',
    ];
  }

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    super.attributeChangedCallback(name, old, value);
    if (name.startsWith('aria-')) this.requestUpdate();
  }

  constructor() {
    super();
    this.checked = false;
    this.indeterminate = false;
    this.triState = false;
    this.cycle = '';
    this.resolveMode = 'on';
    this.value = '';
    this.name = '';
    this.disabled = false;
    this.readOnly = false;
    this.reason = '';
    this.showReason = false;
    this.required = false;
    this.invalid = false;
    this.error = '';
    this.validateOn = 'change';
    this.controlled = false;
    this.group = '';
    this.groupLabel = '';
    this.confirmChange = 'none';
    this.confirmMessage = '';
    this.size = 'md';
    this.tone = 'primary';
    this.density = 'comfortable';
    this.onLabel = '';
    this.offLabel = '';
    this.onIcon = '';
    this.offIcon = '';
    this.labelPosition = 'end';
    this.description = '';
    this.color = '';
    this.shape = 'pill';
    this.thumbTemplate = undefined;
    this.loading = false;
    this.variant = 'switch';
    this.options = '';
    this.animation = 'slide';
    this.duration = 120;
    this.tooltip = '';
    this.helpText = '';
    this.legend = '';
    this.master = false;
    this.dependsOn = '';
    this.exclusive = false;
    this.presets = undefined;
    this.filter = '';
    this.showModified = false;
    this.modifiedLabel = 'Modified';
    this.locked = false;
    this.lockReason = '';
    this.schedule = '';
    this.autoOff = 0;
    this.autosave = '';
    this.submitAs = 'mapped';
    this.pattern = '';
    this.conflict = 'server';
    this.trackHistory = false;
    this.testing = false;
    this.persistKey = '';
    this.syncTabs = false;
    this.offlineQueue = false;
    this.optimistic = false;
    this.ssr = false;
    this.progressive = false;
    this.conflictRule = 'stored';
    this.updatedAt = 0;
    this.lazyParts = false;
    this.print = true;
    this.failSafe = '';
    this.timeZone = '';
    this.locale = '';
    this.partsShown = true;
    this.keymap = 'space,enter';
    this.enterToggles = true;
    this.draggable = false;
    this.flickVelocity = 0;
    this.holdToToggle = false;
    this.holdDuration = 600;
    this.debounce = 0;
    this.lock = 0;
    this.beforeChange = undefined;
    this.states = true;
    this.haptics = false;
    this.sound = false;
    this.shortcut = '';
    this.touchTarget = 0;
    this.renderBudget = 4;
    this.maxPoints = 100;
    this.emptyContent = '';
    this.resizeMode = 'none';
    this.minSize = 160;
    this.showDiagnostics = false;
    this.clock = undefined;
    this.errorState = '';
    this.adapter = 'boolean';
    this.customAdapter = undefined;
    this.messages = undefined;
    this.numberFormat = undefined;
    this.count = undefined;
    this.countForms = undefined;
    this.dateFormat = undefined;
    this.calendar = '';
    this.numberingSystem = '';
    this.bidi = 'auto';
    this.amount = undefined;
    this.currency = '';
    this.unit = '';
    this.collator = undefined;
    this.abbreviate = false;
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 0;
    this.theme = '';
    this.brand = '';
    this.palette = '';
    this.fontScale = 1;
    this.tokens = undefined;
    this.announceLevel = 'state';
    this.textAlternative = false;
    this.showOnFocus = false;
    this.motion = 'auto';
    this.touchTargets = false;
    this.tooltipOpen = false;
    this.formDisabled = false;
    this.shown = false;
    this.pending = undefined;
    this.announcement = '';
  }

  /** `on`, `off` or `mixed`. */
  get state(): WarSwitchState { return state(getSwitchHost(this)); }

  /** Mapped value of the current state, with its original type. */
  get currentValue(): unknown { return currentValue(getSwitchHost(this)); }

  /** True when the state differs from the default state. */
  get dirty(): boolean { return dirty(getSwitchHost(this)); }

  get pristine(): boolean { return pristine(getSwitchHost(this)); }

  /** True once the switch has lost focus. */
  get touched(): boolean { return touched(getSwitchHost(this)); }

  get form(): HTMLFormElement | null { return form(getSwitchHost(this)); }

  get labels(): NodeList { return labels(getSwitchHost(this)); }

  get validity(): ValidityState { return validity(getSwitchHost(this)); }

  get validationMessage(): string { return validationMessage(getSwitchHost(this)); }

  get willValidate(): boolean { return willValidate(getSwitchHost(this)); }

  get effectivelyDisabled(): boolean { return effectivelyDisabled(getSwitchHost(this)); }

  /** Values of the checked switches that share this switch's `group`, in document order. */
  get groupValues(): string[] {
    const values: string[] = [];
    for (const member of this.members()) {
      const text = serializeValue(member.mapped('on'));
      if (member.state === 'on' && text !== null && !values.includes(text))
        values.push(text);
    }
    return values;
  }

  private get model(): SwitchModel { return model(getSwitchHost(this)); }

  private get button(): HTMLButtonElement | null { return button(getSwitchHost(this)); }

  private mapped(state: WarSwitchState): unknown { return mapped(getSwitchHost(this), state); }

  private members(): WarSwitch[] {
    if (!this.group) return [];
    const root = this.getRootNode() as ParentNode;
    if (typeof root.querySelectorAll !== 'function') return [this];
    return [...root.querySelectorAll(this.localName)].filter(
      (node): node is WarSwitch =>
        node instanceof WarSwitch &&
        node.group === this.group &&
        node.form === this.form,
    );
  }

  private recordChange(from: WarSwitchState, cause: WarSwitchCause): void { recordChange(getSwitchHost(this), from, cause); }

  private applyPattern(): void { applyPattern(getSwitchHost(this)); }

  private lazyHidden(): boolean { return lazyHidden(getSwitchHost(this)); }

  private printText(): string { return printText(getSwitchHost(this)); }

  private differsFromDefault(): boolean { return differsFromDefault(getSwitchHost(this)); }

  private dependencyOff(): boolean {
    if (!this.dependsOn) return false;
    const root = this.getRootNode() as Document | ShadowRoot;
    const target = root.getElementById?.(this.dependsOn);
    return target instanceof WarSwitch && target.state !== 'on';
  }

  /** Switches that can be bulk-changed: not locked, disabled or read-only. */
  private editable(): WarSwitch[] {
    const list = this.group ? this.members() : [this];
    return list.filter((m) => !m.locked && !m.disabled && !m.readOnly);
  }

  private bulkSet(targets: WarSwitch[], value: (m: WarSwitch) => boolean): void {
    bulk = true;
    try {
      for (const m of targets) m.setChecked(value(m));
    } finally {
      bulk = false;
    }
    this.syncMaster();
  }

  private verify(info: WarSwitchChangeDetail, before: { checked: boolean; indeterminate: boolean },): void { verify(getSwitchHost(this), info, before); }

  /** Changes made while offline and not yet synced. */
  get queue(): readonly { checked: boolean; at: number }[] { return queue(getSwitchHost(this)); }

  /** Emits `war-sync` for every queued change and clears the queue. */
  flushQueue(): number { return flushQueue(getSwitchHost(this)); }

  /** Current states of the group (or this switch) keyed by name, as plain data. */
  exportState(): { [name: string]: WarSwitchState } { return exportState(getSwitchHost(this)); }

  /** Applies an exported state; unknown names and invalid values are skipped. Returns the applied count. */
  importState(data: unknown): number { return importState(getSwitchHost(this), data); }

  /** The schedule formatted for `timeZone` and `locale`. */
  getScheduleText(): string {
    return this.feature<typeof Schedule>('schedule')?.text(this) ?? '';
  }

  private readonly onStorage = (event: StorageEvent): void => {
    this.feature<typeof Persistence>('persistence')?.onStorage(this, event);
  };

  private readonly onOnline = (): void => onOnline(getSwitchHost(this));

  /** Applies a server value; `conflict` decides what happens when the user already changed it. */
  applyRemote(checked: boolean): 'applied' | 'kept' | 'pending' {
    const feature = this.feature<typeof Conflict>('conflict');
    if (feature) return feature.applyRemote(this, checked);
    this.setChecked(checked);
    return 'applied';
  }

  /** Settles a pending conflict by taking the server value or keeping the local one. */
  resolveConflict(useRemote: boolean): void {
    this.feature<typeof Conflict>('conflict')?.resolveConflict(this, useRemote);
  }

  /** Recorded state changes while `trackHistory` is on. */
  get history(): readonly { at: number; from: WarSwitchState; to: WarSwitchState; cause: string }[] { return history(getSwitchHost(this)); }

  /** Reverts the most recent recorded change. Returns whether something was undone. */
  undo(): boolean { return undo(getSwitchHost(this)); }

  /** Sets every editable switch of the group; without a value it inverts the majority. */
  bulkToggle(value?: boolean): void { bulkToggle(getSwitchHost(this), value); }

  /** Local counters of interactions; nothing is sent anywhere. */
  getStats(): { changes: number; pointer: number; keyboard: number; programmatic: number; reset: number; lastChangeAt: number } { return getStats(getSwitchHost(this)); }

  /** A plain snapshot of everything a test needs to assert on. */
  getState(): { state: WarSwitchState; checked: boolean; indeterminate: boolean; value: string; disabled: boolean; readOnly: boolean; locked: boolean; loading: boolean; dirty: boolean; valid: boolean; } { return getState(getSwitchHost(this)); }

  /** Turns every editable switch of the group on. */
  selectAll(): void { selectAll(getSwitchHost(this)); }

  /** Turns every editable switch of the group off. */
  clearAll(): void { clearAll(getSwitchHost(this)); }

  /** Applies `{ [name]: boolean }` to the group members with that `name`. */
  apply(values: { [name: string]: boolean }): void { apply(getSwitchHost(this), values); }

  /** Applies one of the `presets` by name; returns whether it exists. */
  applyPreset(name: string): boolean { return applyPreset(getSwitchHost(this), name); }

  private syncMaster(): void { syncMaster(getSwitchHost(this)); }

  /** Group, dependency, exclusivity, autosave and auto-off rules after a state was applied. */
  private afterApply(): void {
    const internals = getSwitchInternals(this);
    const root = this.getRootNode() as ParentNode;
    if (this.id && typeof root.querySelectorAll === 'function')
      for (const node of root.querySelectorAll(this.localName))
        if (node instanceof WarSwitch && node.dependsOn === this.id) {
          if (this.state !== 'on') node.checked = false;
          node.requestUpdate();
        }
    this.feature<typeof Persistence>('persistence')?.persist(this);
    if (this.offlineQueue && typeof navigator !== 'undefined' && navigator.onLine === false)
      internals.queue.push({ checked: this.checked, at: this.now() });
    if (this.autosave) {
      try {
        localStorage.setItem(this.autosave, String(this.checked));
      } catch {
        /* storage may be unavailable */
      }
    }
    clearTimeout(internals.autoOffTimer);
    if (this.checked && this.autoOff > 0)
      internals.autoOffTimer = setTimeout(() => this.setChecked(false), this.autoOff);
    if (bulk || !this.group) return;
    if (this.master) {
      this.bulkSet(
        this.editable().filter((m) => !m.master),
        () => this.checked,
      );
      return;
    }
    if (this.exclusive && this.checked)
      this.bulkSet(
        this.members().filter((m) => m !== this && m.exclusive && m.checked),
        () => false,
      );
    else this.syncMaster();
  }

  /** Flips the switch (or advances the cycle) from code; fires `war-change` with cause `programmatic`. */
  toggle(): boolean { return toggle(getSwitchHost(this)); }

  /**
   * Sets the state from code and fires `war-change` with cause `programmatic` when it changed.
   * Accepts a boolean or `'mixed'`; anything else is ignored. Returns whether the state changed.
   */
  setChecked(checked: boolean | 'mixed'): boolean { return setChecked(getSwitchHost(this), checked); }

  /** Restores the default state and clears dirty, touched and validation flags; one `war-change` if the state changed. */
  reset(): void { reset(getSwitchHost(this)); }

  override focus(options?: FocusOptions): void { focus(getSwitchHost(this), options); }

  override blur(): void { blur(getSwitchHost(this)); }

  /** Shows validation now and returns whether the switch is valid. */
  validate(): boolean { return validate(getSwitchHost(this)); }

  checkValidity(): boolean { return checkValidity(getSwitchHost(this)); }

  reportValidity(): boolean { return reportValidity(getSwitchHost(this)); }

  setCustomValidity(message: string): void { setCustomValidity(getSwitchHost(this), message); }

  private now(): number { return now(getSwitchHost(this)); }

  /** Local render timings; nothing leaves the page. */
  diagnostics(): { renders: number; lastRenderMs: number; maxRenderMs: number; overBudget: number; } { return diagnostics(getSwitchHost(this)); }

  /** The state combinations a visual regression run should cover. */
  static get referenceStates(): {
    name: string;
    checked?: boolean;
    indeterminate?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    loading?: boolean;
    invalid?: boolean;
  }[] {
    return [
      { name: 'off' },
      { name: 'on', checked: true },
      { name: 'mixed', indeterminate: true },
      { name: 'disabled', disabled: true },
      { name: 'readonly', checked: true, readOnly: true },
      { name: 'loading', loading: true },
      { name: 'invalid', invalid: true },
    ];
  }

  /** The retained history plus how many older entries were summarised away. */
  historySummary(): { kept: number; summarised: number } { return historySummary(getSwitchHost(this)); }

  /** Defers rendering until `resume()`; state and events keep working. */
  pause(): void { pause(getSwitchHost(this)); }

  resume(): void { resume(getSwitchHost(this)); }

  protected override shouldUpdate(): boolean { return shouldUpdate(getSwitchHost(this)); }

  /** Removes the element and releases timers and observers. */
  destroy(): void { destroy(getSwitchHost(this)); }

  /** Loads an optional feature once; a failure is reported and can be retried. */
  loadFeature(name: string, loader: () => Promise<unknown>): Promise<unknown> { return loadFeature(getSwitchHost(this), name, loader); }

  private fail(source: string, error: unknown): void { fail(getSwitchHost(this), source, error); }

  /** The message of the last failure, or an empty string. */
  get failure(): string { return failure(getSwitchHost(this)); }

  /** Clears the failure and performs the user change again. */
  retry(): void { retry(getSwitchHost(this)); }

  /** `war-*` events fired while `testing` is on. */
  get eventLog(): readonly { type: string; at: number }[] { return eventLog(getSwitchHost(this)); }

  override dispatchEvent(event: Event): boolean {
    const internals = getSwitchInternals(this);
    if (this.testing && event.type.startsWith('war-')) {
      internals.events.push({ type: event.type, at: this.now() });
      if (internals.events.length > 100) internals.events.shift();
    }
    return super.dispatchEvent(event);
  }

  private get activeAdapter(): WarSwitchAdapter { return activeAdapter(getSwitchHost(this)); }

  /** The state in the shape of the adapter. */
  toData(): unknown { return toData(getSwitchHost(this)); }

  /** Sets the state from application data; fires `war-change` as programmatic. */
  fromData(data: unknown): boolean { return fromData(getSwitchHost(this), data); }

  private get activeLocale(): string { return activeLocale(getSwitchHost(this)); }

  private msg(key: string, values?: { [name: string]: string }): string { return msg(getSwitchHost(this), key, values); }

  /** Merges message overrides; keys that are not given keep falling back. */
  setMessages(messages: { [key: string]: string }): void { setMessages(getSwitchHost(this), messages); }

  private numberOptions(extra: Intl.NumberFormatOptions = {},): Intl.NumberFormatOptions { return numberOptions(getSwitchHost(this), extra); }

  /** `count` in words and `amount` with its currency or unit, for the active locale. */
  get formattedValues(): string { return formattedValues(getSwitchHost(this)); }

  /** Labels of the group (or this switch) in the order of the locale. */
  sortedLabels(): string[] { return sortedLabels(getSwitchHost(this)); }

  private readonly onScheme = (): void => this.applyTheme();

  private themeTokens(): { [name: string]: string } { return themeTokens(getSwitchHost(this)); }

  private applyTheme(): void { applyTheme(getSwitchHost(this)); }

  /** Every design token in effect on this switch, as plain name and value pairs. */
  exportTokens(): { [name: string]: string } { return exportTokens(getSwitchHost(this)); }

  private referencedText(attribute: string): string { return referencedText(getSwitchHost(this), attribute); }

  /** The computed accessible name: `aria-labelledby`, `aria-label`, then the label content. */
  get accessibleName(): string { return accessibleName(getSwitchHost(this)); }

  private stateText(): string { return stateText(getSwitchHost(this)); }

  /** The text alternative: name, state and any description, reason or error. */
  describe(): string { return describe(getSwitchHost(this)); }

  /** Name, value and position of this switch inside its group. */
  itemInfo(): { name: string; value: string; position: number; size: number } { return itemInfo(getSwitchHost(this)); }

  /** Every key this switch responds to, for help screens. */
  keyMap(): { key: string; action: string }[] { return keyMap(getSwitchHost(this)); }

  /** The keyboard path for every pointer gesture that is turned on. */
  get keyboardAlternatives(): { pointer: string; keyboard: string }[] { return keyboardAlternatives(getSwitchHost(this)); }

  /** Announces text politely; messages sent in the same burst are grouped. */
  announce(message: string): void { announce(getSwitchHost(this), message); }

  /** Summary of what changed since the last call (empty change says so). */
  describeChanges(): string { return describeChanges(getSwitchHost(this)); }

  /** The latest change in words, without consuming it. */
  get changeSummary(): string { return changeSummary(getSwitchHost(this)); }

  formResetCallback(): void { formResetCallback(getSwitchHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getSwitchHost(this), disabled); }

  formStateRestoreCallback(state: string | File | FormData | null): void { formStateRestoreCallback(getSwitchHost(this), state); }

  private next(): SwitchModel { return next(getSwitchHost(this)); }

  private detail(next: SwitchModel, cause: WarSwitchCause,): WarSwitchChangeDetail { return detail(getSwitchHost(this), next, cause); }

  /** Applies a model. User causes ask first (cancelable) and never apply in controlled mode. */
  private commit(next: SwitchModel, cause: WarSwitchCause): boolean { return commit(getSwitchHost(this), next, cause); }

  private announceState(kind: 'reset' | 'change'): void { announceState(getSwitchHost(this), kind); }

  private needsConfirm(next: SwitchModel): boolean { return needsConfirm(getSwitchHost(this), next); }

  /** Debounce, lock, `beforechange` and the async `beforeChange` hook; true when the change may proceed. */
  private gate(next: SwitchModel, cause: WarSwitchCause,): boolean | Promise<boolean> { return gate(getSwitchHost(this), next, cause); }

  private feedback(): void { feedback(getSwitchHost(this)); }

  private async request(cause: WarSwitchCause, forced?: SwitchModel,): Promise<void> { return request(getSwitchHost(this), cause, forced); }

  private settle(accepted: boolean, next: SwitchModel, cause: WarSwitchCause) { return settle(getSwitchHost(this), accepted, next, cause); }

  private answer(accepted: boolean): void { answer(getSwitchHost(this), accepted); }

  override connectedCallback(): void {
    const internals = getSwitchInternals(this);
    super.connectedCallback();
    this.addEventListener('invalid', this.onInvalid);
    document.addEventListener('keydown', this.onShortcut);
    window.addEventListener('storage', this.onStorage);
    window.addEventListener('online', this.onOnline);
    internals.scheme = window.matchMedia?.('(prefers-color-scheme: dark)');
    internals.scheme?.addEventListener?.('change', this.onScheme);
    this.adoptFallback();
    if (this.hasUpdated && this.resizeMode === 'auto') this.watchWidth();
    this.feature<typeof Persistence>('persistence')?.restore(this);
    if (this.autosave) {
      try {
        const saved = localStorage.getItem(this.autosave);
        if (saved === 'true' || saved === 'false') this.checked = saved === 'true';
      } catch {
        /* storage may be unavailable */
      }
    }
  }

  override disconnectedCallback(): void {
    const internals = getSwitchInternals(this);
    this.removeEventListener('invalid', this.onInvalid);
    document.removeEventListener('keydown', this.onShortcut);
    window.removeEventListener('storage', this.onStorage);
    window.removeEventListener('online', this.onOnline);
    internals.scheme?.removeEventListener?.('change', this.onScheme);
    clearTimeout(internals.holdTimer);
    this.feature<typeof Schedule>('schedule')?.stop(this);
    clearTimeout(internals.autoOffTimer);
    clearTimeout(internals.announceTimer);
    internals.unwatch?.();
    internals.unwatch = undefined;
    super.disconnectedCallback();
  }

  private watchWidth(): void { watchWidth(getSwitchHost(this)); }

  /** Takes over a server-rendered native checkbox when `progressive`. */
  private adoptFallback(): void { adoptFallback(getSwitchHost(this)); }

  private readonly onInvalid = (): void => onInvalid(getSwitchHost(this));

  protected override willUpdate(changed: PropertyValues): void {
    const internals = getSwitchInternals(this);
    internals.startedAt = performance.now();
    super.willUpdate(changed);
    if (changed.has('pattern')) this.applyPattern();
    if (changed.has('lazyParts')) this.partsShown = !this.lazyParts;
    if (!internals.baseline) {
      this.adoptFallback();
      internals.baseline = {
        checked: this.defaultChecked ?? this.checked,
        indeterminate: this.indeterminate,
      };
      if (this.defaultChecked !== undefined) this.checked = this.defaultChecked;
    } else if (
      changed.has('defaultChecked') &&
      this.defaultChecked !== undefined
    ) {
      internals.baseline = { ...internals.baseline, checked: this.defaultChecked };
      if (!internals.changed) this.checked = this.defaultChecked;
    }
    if (
      !internals.warned &&
      this.onValue !== undefined &&
      this.onValue === this.offValue
    ) {
      internals.warned = true;
      devWarn(
        'war-switch',
        'on-value and off-value are equal; the form cannot tell the states apart.',
      );
    }
    this.syncForm();
  }

  protected override updated(changed: PropertyValues): void {
    const internals = getSwitchInternals(this);
    super.updated(changed);
    const elapsed = performance.now() - internals.startedAt;
    internals.perf.renders += 1;
    internals.perf.lastRenderMs = elapsed;
    internals.perf.maxRenderMs = Math.max(internals.perf.maxRenderMs, elapsed);
    if (elapsed > this.renderBudget) internals.perf.overBudget += 1;
    if (changed.has('resizeMode') || changed.has('minSize')) this.watchWidth();
    if (!internals.unnamedWarned && !this.accessibleName) {
      internals.unnamedWarned = true;
      devWarn('war-switch', 'a switch needs a label or aria-label.');
    }
    this.dataset.state = this.state;
    if (this.ssr && !this.hasAttribute('data-hydrated')) {
      this.setAttribute('data-hydrated', '');
      this.emit('hydrated', { state: this.state });
    }
    if (this.testing) {
      this.setAttribute('data-testid', this.getAttribute('data-testid') ?? (this.name || 'war-switch'));
      this.animation = 'none';
    }
    if (
      ['theme', 'brand', 'palette', 'fontScale', 'tokens', 'color'].some((key) =>
        changed.has(key),
      )
    )
      this.applyTheme();
    if (changed.has('locale') && (this.locale || changed.get('locale'))) {
      if (this.locale) this.lang = this.locale;
      else this.removeAttribute('lang');
      this.emit('localechange', { locale: this.activeLocale });
    }
    if (changed.has('writingMode')) {
      this.dataset.writing = this.writingMode;
      this.style.setProperty('--war-switch-writing-mode', this.writingMode);
    }
    if (changed.has('lineHeight'))
      this.style.lineHeight =
        this.lineHeight > 0 ? String(this.lineHeight) : '';
    if (changed.has('duration')) {
      this.style.setProperty('--war-switch-duration', String(this.duration));
    }
    if (changed.has('filter') && this.filter !== undefined) {
      const query = this.filter.trim().toLowerCase();
      for (const m of this.group ? this.members() : [this])
        m.toggleAttribute(
          'data-filtered-out',
          query !== '' && !(m.textContent ?? '').toLowerCase().includes(query),
        );
    }
    if (changed.has('persistKey'))
      this.feature<typeof Persistence>('persistence')?.restore(this);
    if (changed.has('schedule'))
      this.feature<typeof Schedule>('schedule')?.sync(this);
    if (changed.has('touchTarget'))
      this.style.setProperty(
        '--war-switch-touch-target',
        this.touchTarget > 0 ? `${this.touchTarget}px` : '',
      );
    const flags: Record<string, boolean> = {
      [this.state]: true,
      readonly: this.readOnly,
      invalid: this.showInvalid,
      dirty: this.dirty,
      touched: internals.touched,
      disabled: this.effectivelyDisabled,
      loading: this.loading,
    };
    const states = this.internals?.states;
    for (const [name, on] of Object.entries(flags)) {
      try {
        if (on) states?.add(name);
        else states?.delete(name);
      } catch {
        // custom states are unavailable in this browser
      }
    }
    for (const name of ['on', 'off', 'mixed'])
      if (name !== this.state) {
        try {
          states?.delete(name);
        } catch {
          // ignore
        }
      }
  }

  private get missing(): boolean { return missing(getSwitchHost(this)); }

  private get message(): string { return message(getSwitchHost(this)); }

  private get showInvalid(): boolean { return showInvalid(getSwitchHost(this)); }

  private syncForm(): void { syncForm(getSwitchHost(this)); }

  private get rtl(): boolean { return rtl(getSwitchHost(this)); }

  private readonly onKeydown = (event: KeyboardEvent): void => onKeydown(getSwitchHost(this), event);

  private readonly onKeyup = (event: KeyboardEvent): void => onKeyup(getSwitchHost(this), event);

  private readonly onShortcut = (event: KeyboardEvent): void => onShortcut(getSwitchHost(this), event);

  private readonly onPointerdown = (event: PointerEvent): void => onPointerdown(getSwitchHost(this), event);

  private readonly onPointermove = (event: PointerEvent): void => onPointermove(getSwitchHost(this), event);

  private readonly onPointerend = (event: PointerEvent): void => onPointerend(getSwitchHost(this), event);

  private readonly onClick = (event: MouseEvent): void => onClick(getSwitchHost(this), event);

  private readonly onBlur = (): void => onBlur(getSwitchHost(this));

  private readonly onPromptKey = (event: KeyboardEvent): void => onPromptKey(getSwitchHost(this), event);

  override render() { return render(getSwitchHost(this)); }
}

defineWarElement('switch', WarSwitch);

declare global {
  interface HTMLElementTagNameMap {
    'war-switch': WarSwitch;
  }
}
