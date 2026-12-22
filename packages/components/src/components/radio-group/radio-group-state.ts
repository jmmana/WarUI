import { radioGroupLayoutStyles } from './radio-group-styles-layout.js';
import { radioGroupVariantStyles } from './radio-group-styles-variants.js';
import type * as Remote from './features/remote.js';
import type * as Persistence from './features/persistence.js';
import { formatNumber } from './logic.js';
import type { WarRadioGroupCause, WarRadioGroupChangeDetail, WarRadioGroupState } from './types.js';
import { asRadioGroup, type RadioGroupHost } from './radio-group-host.js';

/** Executes log for WarRadioGroup. */
export function log(host: RadioGroupHost, type: string): void {
  host.eventLog.push({ type, value: host.value, at: host.clock() });
  if (host.eventLog.length > 50) host.eventLog.shift();
}

/** Executes interact for WarRadioGroup. */
export function interact(host: RadioGroupHost, kind: 'focus' | 'select' | 'search'): void {
  host.stats[kind] += 1;
  host.log(kind);
  host.emit('interaction', { kind, value: host.value });
}

/** Executes say for WarRadioGroup. */
export function say(host: RadioGroupHost, message: string): void {
  if (host.announce !== 'off') host.announcement = message;
}

/** Executes commit for WarRadioGroup. */
export function commit(host: RadioGroupHost, value: string, cause: WarRadioGroupCause): boolean {
  const previousValue = host.value;
  if (value === previousValue) return false;
  const detail = { value, previousValue, cause };
  if (!host.emit('before-change', detail, { cancelable: true })) {
    host.requestUpdate();
    return false;
  }
  if (!host.controlled) {
    host.value = value;
    if (cause !== 'undo') {
      host.past.push(previousValue);
      host.past = host.past.slice(
        -Math.max(host.historyLimit, 0) || Infinity,
      );
      if (host.historyLimit <= 0) host.past = [];
    }
    host.feature<typeof Persistence>('persistence')?.persist(asRadioGroup(host), value);
  }
  // A new choice stops any preview that is still playing.
  for (const media of host.renderRoot.querySelectorAll<HTMLMediaElement>(
    'audio, video',
  ))
    media.pause();
  host.requestUpdate();
  const item = host.items.find((entry) => entry.value === value);
  let message = value
    ? host.text('selected', { label: host.labelOf(item) })
    : host.text('cleared');
  if (cause === 'reset') message = host.text('reset');
  if (host.announce === 'verbose' && item?.description)
    message = `${message}. ${item.description}`;
  host.say(message);
  host.log('change');
  host.emit<WarRadioGroupChangeDetail>('change', detail);
  return true;
}

/** Executes choose for WarRadioGroup. */
export function choose(host: RadioGroupHost, value: string): void {
  if (host.effectivelyDisabled || host.readOnly || host.busy) return;
  host.isTouched = true;
  let next = value;
  if (value === host.value) {
    if (!host.allowDeselect || host.required) return;
    next = '';
  }
  if (host.confirmChange && host.value) {
    host.pending = next;
    host.requestUpdate();
    return;
  }
  host.apply(next);
}

/** Executes apply for WarRadioGroup. */
export function apply(host: RadioGroupHost, value: string): void {
  const previous = host.value;
  const cause = value ? 'user' : 'deselect';
  if (!host.commit(value, cause)) return;
  host.interact('select');
  void host.runAsyncValidator();
  void host.save(value, previous);
}

/** Executes save for WarRadioGroup. */
export async function save(host: RadioGroupHost, value: string, previous: string): Promise<void> {
  if (!host.saveChoice) return;
  host.busy = true;
  host.errorState = '';
  host.say(host.text('saving'));
  try {
    await host.saveChoice(value);
  } catch (error) {
    host.errorState = error instanceof Error ? error.message : 'save';
    if (!host.controlled) host.value = previous;
    host.emit('error', { source: 'save', error, value });
  } finally {
    host.busy = false;
  }
}

/** Executes select for WarRadioGroup. */
export function select(host: RadioGroupHost, value: string): boolean {
  const item = host.items.find((entry) => entry.value === value);
  if (!item || item.disabled) return false;
  return host.commit(value, 'api');
}

/** Executes clear for WarRadioGroup. */
export function clear(host: RadioGroupHost): boolean {
  return host.commit('', 'api');
}

/** Executes reset for WarRadioGroup. */
export function reset(host: RadioGroupHost): void {
  host.commit(host.defaultValue, 'reset');
  host.forget();
}

/** Executes forget for WarRadioGroup. */
export function forget(host: RadioGroupHost): void {
  host.isTouched = false;
  host.submitted = false;
  host.asyncError = '';
  host.past = [];
  host.feature<typeof Persistence>('persistence')?.forget(asRadioGroup(host));
  host.requestUpdate();
}

/** Computes history for WarRadioGroup. */
export function history(host: RadioGroupHost): readonly string[] {
  return [...host.past];
}

/** Executes undo for WarRadioGroup. */
export function undo(host: RadioGroupHost): boolean {
  const value = host.past.pop();
  return value === undefined ? false : host.commit(value, 'undo');
}

/** Executes applyPreset for WarRadioGroup. */
export function applyPreset(host: RadioGroupHost, name: string): boolean {
  const value = host.presets?.[name];
  return value === undefined ? false : host.select(value);
}

/** Executes focusOption for WarRadioGroup. */
export function focusOption(host: RadioGroupHost, value: string): boolean {
  const input = host.inputs().find((entry) => entry.value === value);
  if (!input || input.disabled) return false;
  host.active = value;
  input.focus();
  host.requestUpdate();
  return true;
}

/** Executes focus for WarRadioGroup. */
export function focus(host: RadioGroupHost, options?: FocusOptions): void {
  host.inputs()
    .find((input) => input.tabIndex === 0)
    ?.focus(options);
}

/** Executes getStats for WarRadioGroup. */
export function getStats(host: RadioGroupHost): Readonly<{ focus: number; select: number; search: number }> {
  return { ...host.stats };
}

/** Executes resetStats for WarRadioGroup. */
export function resetStats(host: RadioGroupHost): void {
  host.stats = { focus: 0, select: 0, search: 0 };
}

/** Executes getEventLog for WarRadioGroup. */
export function getEventLog(host: RadioGroupHost): readonly { type: string; value: string; at: number }[] {
  return [...host.eventLog];
}

/** Executes getState for WarRadioGroup. */
export function getState(host: RadioGroupHost): WarRadioGroupState {
  return {
    value: host.value,
    options: host.visible.map((item) => ({
      value: item.value,
      label: host.labelOf(item),
      checked: item.value === host.value,
      disabled: host.isOff(item),
    })),
    dirty: host.dirty,
    touched: host.touched,
    errors: host.errors,
    disabled: host.effectivelyDisabled,
    readOnly: host.readOnly,
  };
}

/** Executes describe for WarRadioGroup. */
export function describe(host: RadioGroupHost): string {
  const lines = host.items.map(
    (item, index) =>
      `${formatNumber(index + 1, host.effectiveLocale)}. ${host.labelOf(item)}` +
      (item.value === host.value ? ' (x)' : ''),
  );
  return [host.label, ...lines].filter(Boolean).join('\n');
}

/** Executes describeChanges for WarRadioGroup. */
export function describeChanges(host: RadioGroupHost): string {
  if (!host.dirty) return '';
  const name = (value: string) =>
    host.labelOf(host.items.find((item) => item.value === value)) || '-';
  const steps = host.past.length;
  return `${name(host.defaultValue)} → ${name(host.value)}${steps > 1 ? ` (${steps})` : ''}`;
}

/** Executes diagnostics for WarRadioGroup. */
export function diagnostics(host: RadioGroupHost) {
  const values = host.items.map((item) => item.value);
  return {
    options: values.length,
    rendered: host.inputs().length,
    duplicates: values.filter((value, at) => values.indexOf(value) !== at),
    unknownValue: Boolean(host.value) && !values.includes(host.value),
    errors: host.errors,
  };
}

/** Executes exportTokens for WarRadioGroup. */
export async function getTokenValues(host: RadioGroupHost): Promise<Record<string, string>> {
  const { getGroupTokenNames: listGroupTokenNames } = await import('./tools.js');
  const computed = host.ownerDocument.defaultView?.getComputedStyle(host);
  return Object.fromEntries(
    listGroupTokenNames(radioGroupLayoutStyles.cssText + radioGroupVariantStyles.cssText).map((name) => [
      name,
      computed?.getPropertyValue(name).trim() ?? '',
    ]),
  );
}

/** Executes retry for WarRadioGroup. */
export async function retry(host: RadioGroupHost): Promise<void> {
  if (!host.loadItems) {
    host.errorState = '';
    return;
  }
  // Before the feature loads, setting `loadItems` runs host again on load.
  await host.feature<typeof Remote>('remote')?.retry(asRadioGroup(host));
}

/** Executes pause for WarRadioGroup. */
export function pause(host: RadioGroupHost, paused = true): void {
  host.paused = paused;
  if (!paused) host.requestUpdate();
}

/** Executes destroy for WarRadioGroup. */
export function destroy(host: RadioGroupHost): void {
  host.remove();
  host.past = [];
  host.eventLog = [];
}

export { getTokenValues as exportTokens };
