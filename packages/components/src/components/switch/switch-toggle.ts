import { nextModel, parseCycle, serializeValue, stateOf, type SwitchModel, type WarSwitchState } from './switch-state.js';
import type { WarSwitchCause, WarSwitchChangeDetail } from './switch-types.js';
import { isUser } from './switch-constants.js';
import type { SwitchHost } from './switch-host.js';
import { getSwitchInternals } from './switch-internals.js';
import type { WarSwitch } from './war-switch.js';

/** Executes recordChange for WarSwitch. */
export function recordChange(host: SwitchHost, from: WarSwitchState, cause: WarSwitchCause): void {
  const internals = getSwitchInternals(host);
  const to = host.state;
  if (host.trackHistory)
    internals.log.push({ at: host.now(), from, to, cause });
  while (internals.log.length > Math.max(1, host.maxPoints)) {
    internals.log.shift();
    internals.dropped += 1;
  }
  internals.stats.changes += 1;
  internals.stats.lastChangeAt = host.now();
  if (cause === 'pointer') internals.stats.pointer += 1;
  else if (cause === 'keyboard') internals.stats.keyboard += 1;
  else if (cause === 'reset') internals.stats.reset += 1;
  else internals.stats.programmatic += 1;
  host.emit('interaction', { cause, from, to, stats: { ...internals.stats } });
}

/** Executes verify for WarSwitch. */
export function verify(host: SwitchHost, info: WarSwitchChangeDetail, before: { checked: boolean; indeterminate: boolean },): void {
  const rollback = (): void => {
    host.checked = before.checked;
    host.indeterminate = before.indeterminate;
    if (host.failSafe) host.checked = host.failSafe === 'on';
    host.emit('rollback', { state: host.state, attempted: info.state });
  };
  let result: boolean | Promise<boolean>;
  try {
    result = host.beforeChange?.(info) ?? true;
  } catch (error) {
    host.fail('beforeChange', error);
    rollback();
    return;
  }
  void Promise.resolve(result).then(
    (ok) => {
      if (ok !== true) rollback();
    },
    (error: unknown) => {
      host.fail('beforeChange', error);
      rollback();
    },
  );
}

/** Computes queue for WarSwitch. */
export function queue(host: SwitchHost): readonly { checked: boolean; at: number }[] {
  const internals = getSwitchInternals(host);
  return [...internals.queue];
}

/** Executes flushQueue for WarSwitch. */
export function flushQueue(host: SwitchHost): number {
  const internals = getSwitchInternals(host);
  const items = internals.queue.splice(0);
  for (const item of items) host.emit('sync', item);
  return items.length;
}

/** Executes apply for WarSwitch. */
export function apply(host: SwitchHost, values: { [name: string]: boolean }): void {
  host.bulkSet(
    host.editable().filter((m) => m.name in values),
    (m) => values[m.name] === true,
  );
}

/** Executes applyPreset for WarSwitch. */
export function applyPreset(host: SwitchHost, name: string): boolean {
  const preset = host.presets?.[name];
  if (!preset) return false;
  host.apply(preset);
  return true;
}

/** Executes toggle for WarSwitch. */
export function toggle(host: SwitchHost): boolean {
  return host.commit(host.next(), 'programmatic');
}

/** Executes setChecked for WarSwitch. */
export function setChecked(host: SwitchHost, checked: boolean | 'mixed'): boolean {
  if (checked === 'mixed')
    return host.commit(
      { checked: host.checked, indeterminate: true },
      'programmatic',
    );
  if (typeof checked !== 'boolean') return false;
  return host.commit({ checked, indeterminate: false }, 'programmatic');
}

/** Executes reset for WarSwitch. */
export function reset(host: SwitchHost): void {
  const internals = getSwitchInternals(host);
  const base = internals.baseline ?? host.model;
  internals.changed = false;
  internals.touched = false;
  host.shown = false;
  host.commit(base, 'reset');
}

/** Executes next for WarSwitch. */
export function next(host: SwitchHost): SwitchModel {
  return nextModel(host.model, {
    triState: host.triState,
    cycle: parseCycle(host.cycle),
    resolveMode: (['on', 'off', 'previous'] as const).includes(
      host.resolveMode,
    )
      ? host.resolveMode
      : 'on',
  });
}

/** Executes detail for WarSwitch. */
export function detail(host: SwitchHost, next: SwitchModel, cause: WarSwitchCause,): WarSwitchChangeDetail {
  const state = stateOf(next);
  const mapped = host.mapped(state);
  return {
    checked: next.checked,
    indeterminate: next.indeterminate,
    state,
    value: serializeValue(mapped) ?? '',
    mapped,
    previousState: host.state,
    cause,
  };
}

/** Executes commit for WarSwitch. */
export function commit(host: SwitchHost, next: SwitchModel, cause: WarSwitchCause): boolean {
  const internals = getSwitchInternals(host);
  const same =
    next.checked === host.checked &&
    next.indeterminate === host.indeterminate;
  if (same) return false;
  const detail = host.detail(next, cause);
  if (isUser(cause)) {
    if (!host.emit('change', detail, { cancelable: true })) return false;
    if (host.controlled) return false;
  }
  host.checked = next.checked;
  host.indeterminate = next.indeterminate;
  internals.changed = true;
  if (host.validateOn === 'change') host.shown = true;
  if (!isUser(cause)) {
    host.announceState(cause === 'reset' ? 'reset' : 'change');
    host.emit('change', detail);
  }
  if (host.group)
    host.emit('group-change', {
      group: host.group,
      values: host.groupValues,
      cause,
    });
  host.recordChange(detail.previousState, cause);
  host.afterApply();
  return true;
}
