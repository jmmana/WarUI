import { shared } from './switch-shared.js';
import { getSwitchInternals } from './switch-internals.js';
import type * as Persistence from './features/persistence.js';
import { toggle, setChecked, reset, next, detail, commit } from './switch-toggle.js';
import { getSwitchHost } from './switch-host.js';
import { focus, blur } from './switch-interaction.js';
import { validate, checkValidity, reportValidity, setCustomValidity, formResetCallback, formDisabledCallback, formStateRestoreCallback } from './switch-form.js';
import { now, diagnostics, pause, resume, shouldUpdate, destroy, loadFeature, fail, failure, retry, eventLog, activeAdapter, toData, fromData } from './switch-diagnostics.js';
import { historySummary } from './switch-persistence.js';
import { type WarSwitchAdapter } from './switch-adapters.js';
import { activeLocale, msg, setMessages, numberOptions, formattedValues, sortedLabels } from './switch-locale.js';
import { getThemeTokens, applyTheme, exportTokens } from './switch-theme.js';
import { referencedText, accessibleName, stateText, describe, itemInfo, keyMap, keyboardAlternatives, announce, describeChanges, changeSummary } from './switch-accessibility.js';
import './switch-value.js';
import { type SwitchModel } from './switch-state.js';
import { type WarSwitchCause, type WarSwitchChangeDetail } from './switch-types.js';
import { SwitchBaseBehavior1 } from './switch-base-behavior-1.js';
import { WarSwitch } from './war-switch.js';

/** Behavior group 2 of the switch. */
export class SwitchBaseBehavior2 extends SwitchBaseBehavior1 {
  /** Group, dependency, exclusivity, autosave and auto-off rules after a state was applied. */
  protected afterApply(): void {
    const internals = getSwitchInternals(this);
    const root = this.getRootNode() as ParentNode;
    if (this.id && typeof root.querySelectorAll === 'function')
      for (const node of root.querySelectorAll(this.localName))
        if (node instanceof WarSwitch && node.dependsOn === this.id) {
          if (getSwitchHost(this).state !== 'on') node.checked = false;
          node.requestUpdate();
        }
    this.feature<typeof Persistence>('persistence')?.persist(this as unknown as WarSwitch);
    if (getSwitchHost(this).offlineQueue && typeof navigator !== 'undefined' && navigator.onLine === false)
      internals.queue.push({ checked: getSwitchHost(this).checked, at: this.now() });
    if (getSwitchHost(this).autosave) {
      try {
        localStorage.setItem(getSwitchHost(this).autosave, String(getSwitchHost(this).checked));
      } catch {
        /* storage may be unavailable */
      }
    }
    clearTimeout(internals.autoOffTimer);
    if (getSwitchHost(this).checked && getSwitchHost(this).autoOff > 0)
      internals.autoOffTimer = setTimeout(() => this.setChecked(false), getSwitchHost(this).autoOff);
    if (shared.bulk || !getSwitchHost(this).group) return;
    if (getSwitchHost(this).master) {
      getSwitchHost(this).bulkSet(
        getSwitchHost(this).editable().filter((m) => !m.master),
        () => getSwitchHost(this).checked,
      );
      return;
    }
    if (getSwitchHost(this).exclusive && getSwitchHost(this).checked)
      getSwitchHost(this).bulkSet(
        getSwitchHost(this).members().filter((m) => m !== (this as unknown as WarSwitch) && m.exclusive && m.checked),
        () => false,
      );
    else getSwitchHost(this).syncMaster();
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

  protected now(): number { return now(getSwitchHost(this)); }

  /** Local render timings; nothing leaves the page. */
  diagnostics(): { renders: number; lastRenderMs: number; maxRenderMs: number; overBudget: number; } { return diagnostics(getSwitchHost(this)); }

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

  protected fail(source: string, error: unknown): void { fail(getSwitchHost(this), source, error); }

  /** The message of the last failure, or an empty string. */
  get failure(): string { return failure(getSwitchHost(this)); }

  /** Clears the failure and performs the user change again. */
  retry(): void { retry(getSwitchHost(this)); }

  /** `war-*` events fired while `testing` is on. */
  get eventLog(): readonly { type: string; at: number }[] { return eventLog(getSwitchHost(this)); }

  override dispatchEvent(event: Event): boolean {
    const internals = getSwitchInternals(this);
    if (getSwitchHost(this).testing && event.type.startsWith('war-')) {
      internals.events.push({ type: event.type, at: this.now() });
      if (internals.events.length > 100) internals.events.shift();
    }
    return super.dispatchEvent(event);
  }

  protected get activeAdapter(): WarSwitchAdapter { return activeAdapter(getSwitchHost(this)); }

  /** The state in the shape of the adapter. */
  toData(): unknown { return toData(getSwitchHost(this)); }

  /** Sets the state from application data; fires `war-change` as programmatic. */
  fromData(data: unknown): boolean { return fromData(getSwitchHost(this), data); }

  protected get activeLocale(): string { return activeLocale(getSwitchHost(this)); }

  protected msg(key: string, values?: { [name: string]: string }): string { return msg(getSwitchHost(this), key, values); }

  /** Merges message overrides; keys that are not given keep falling back. */
  setMessages(messages: { [key: string]: string }): void { setMessages(getSwitchHost(this), messages); }

  protected numberOptions(extra: Intl.NumberFormatOptions = {},): Intl.NumberFormatOptions { return numberOptions(getSwitchHost(this), extra); }

  /** `count` in words and `amount` with its currency or unit, for the active locale. @exception default-path */
  get formattedValues(): string { return formattedValues(getSwitchHost(this)); }

  /** Labels of the group (or this switch) in the order of the locale. */
  sortedLabels(): string[] { return sortedLabels(getSwitchHost(this)); }

  protected readonly onScheme = (): void => this.applyTheme();

  protected themeTokens(): { [name: string]: string } { return getThemeTokens(getSwitchHost(this)); }

  protected applyTheme(): void { applyTheme(getSwitchHost(this)); }

  /** Every design token in effect on this switch, as plain name and value pairs. */
  exportTokens(): { [name: string]: string } { return exportTokens(getSwitchHost(this)); }

  protected referencedText(attribute: string): string { return referencedText(getSwitchHost(this), attribute); }

  /** The computed accessible name: `aria-labelledby`, `aria-label`, then the label content. @exception default-path */
  get accessibleName(): string { return accessibleName(getSwitchHost(this)); }

  protected stateText(): string { return stateText(getSwitchHost(this)); }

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

  protected next(): SwitchModel { return next(getSwitchHost(this)); }

  protected detail(next: SwitchModel, cause: WarSwitchCause,): WarSwitchChangeDetail { return detail(getSwitchHost(this), next, cause); }

  /** Applies a model. User causes ask first (cancelable) and never apply in controlled mode. */
  protected commit(next: SwitchModel, cause: WarSwitchCause): boolean { return commit(getSwitchHost(this), next, cause); }
}
