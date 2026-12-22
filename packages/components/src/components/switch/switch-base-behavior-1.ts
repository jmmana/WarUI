import { shared } from './switch-shared.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { type WarSwitchState, serializeValue, type SwitchModel } from './switch-state.js';
import { state, currentValue, effectivelyDisabled, model, button, mapped, applyPattern, lazyHidden, printText, differsFromDefault, bulkToggle, selectAll, clearAll, syncMaster } from './switch-value.js';
import { getSwitchHost } from './switch-host.js';
import { dirty, pristine, touched, form, labels, validity, validationMessage, willValidate } from './switch-form.js';
import { type WarSwitchCause, type WarSwitchChangeDetail } from './switch-types.js';
import { recordChange, verify, queue, flushQueue, apply, applyPreset } from './switch-toggle.js';
import { exportState, importState, onOnline, history, undo, getStats, getState } from './switch-persistence.js';
import type * as Schedule from './features/schedule.js';
import type * as Persistence from './features/persistence.js';
import type * as Conflict from './features/conflict.js';
import { WarElement } from '../../base/war-element.js';
import { WarSwitch } from './war-switch.js';

/** Behavior group 1 of the switch. */
export class SwitchBaseBehavior1 extends WarElement {
  readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  protected readonly i18n = new LocalizeController(this);

  /** Set while a saved state is applied; read by the persistence feature. */
  protected restoring = false;

  override attributeChangedCallback(
    name: string,
    old: string | null,
    value: string | null,
  ): void {
    super.attributeChangedCallback(name, old, value);
    if (name.startsWith('aria-')) this.requestUpdate();
  }

  /** `on`, `off` or `mixed`. @exception default-path */
  get state(): WarSwitchState { return state(getSwitchHost(this)); }

  /** Mapped value of the current state, with its original type. */
  get currentValue(): unknown { return currentValue(getSwitchHost(this)); }

  /** True when the state differs from the default state. @exception default-path */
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

  protected get model(): SwitchModel { return model(getSwitchHost(this)); }

  protected get button(): HTMLButtonElement | null { return button(getSwitchHost(this)); }

  protected mapped(state: WarSwitchState): unknown { return mapped(getSwitchHost(this), state); }

  protected members(): WarSwitch[] {
    if (!getSwitchHost(this).group) return [];
    const root = this.getRootNode() as ParentNode;
    if (typeof root.querySelectorAll !== 'function') return [this as unknown as WarSwitch];
    return [...root.querySelectorAll(this.localName)].filter(
      (node): node is WarSwitch =>
        node instanceof WarSwitch &&
        node.group === getSwitchHost(this).group &&
        node.form === this.form,
    );
  }

  protected recordChange(from: WarSwitchState, cause: WarSwitchCause): void { recordChange(getSwitchHost(this), from, cause); }

  protected applyPattern(): void { applyPattern(getSwitchHost(this)); }

  protected lazyHidden(): boolean { return lazyHidden(getSwitchHost(this)); }

  protected printText(): string { return printText(getSwitchHost(this)); }

  protected differsFromDefault(): boolean { return differsFromDefault(getSwitchHost(this)); }

  protected dependencyOff(): boolean {
    if (!getSwitchHost(this).dependsOn) return false;
    const root = this.getRootNode() as Document | ShadowRoot;
    const target = root.getElementById?.(getSwitchHost(this).dependsOn);
    return target instanceof WarSwitch && target.state !== 'on';
  }

  /** Switches that can be bulk-changed: not locked, disabled or read-only. */
  protected editable(): WarSwitch[] {
    const list = getSwitchHost(this).group ? this.members() : [this as unknown as WarSwitch];
    return list.filter((m) => !m.locked && !m.disabled && !m.readOnly);
  }

  protected bulkSet(targets: WarSwitch[], value: (m: WarSwitch) => boolean): void {
    shared.bulk = true;
    try {
      for (const m of targets) m.setChecked(value(m));
    } finally {
      shared.bulk = false;
    }
    this.syncMaster();
  }

  protected verify(info: WarSwitchChangeDetail, before: { checked: boolean; indeterminate: boolean },): void { verify(getSwitchHost(this), info, before); }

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
    return this.feature<typeof Schedule>('schedule')?.text(this as unknown as WarSwitch) ?? '';
  }

  protected readonly onStorage = (event: StorageEvent): void => {
    this.feature<typeof Persistence>('persistence')?.onStorage(this as unknown as WarSwitch, event);
  };

  protected readonly onOnline = (): void => onOnline(getSwitchHost(this));

  /** Applies a server value; `conflict` decides what happens when the user already changed it. */
  applyRemote(checked: boolean): 'applied' | 'kept' | 'pending' {
    const feature = this.feature<typeof Conflict>('conflict');
    if (feature) return feature.applyRemote(this as unknown as WarSwitch, checked);
    getSwitchHost(this).setChecked(checked);
    return 'applied';
  }

  /** Settles a pending conflict by taking the server value or keeping the local one. */
  resolveConflict(useRemote: boolean): void {
    this.feature<typeof Conflict>('conflict')?.resolveConflict(this as unknown as WarSwitch, useRemote);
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

  protected syncMaster(): void { syncMaster(getSwitchHost(this)); }
}
