import type { ButtonGroupHost } from './button-group-host.js';
import { sameValue } from './group-selection.js';
import {
  type WarButtonGroupDateRange,
  resolveDateRange,
} from './button-group-toolbar.js';

/** Executes applyClear for WarButtonGroup. */
export function applyClear(host: ButtonGroupHost): boolean {
  if (host.mode === 'action' || host.current().length === 0) return false;
  if (host.limits().min > 0) {
    host.refuse('min', undefined);
    return false;
  }
  const done = host.request([], 'clear');
  if (done && !host.controlled) host.say(host.t('selectionCleared'));
  return done;
}
/** Executes applySelectAll for WarButtonGroup. */
export function applySelectAll(host: ButtonGroupHost): boolean {
  if (host.mode !== 'multiple') return false;
  const current = host.current();
  const next = [...current];
  const { max } = host.limits();
  let isTruncated = false;
  for (const button of host.selectables()) {
    const value = host.buttonValue(button);
    if (host.isBlocked(button) || next.some((item) => sameValue(item, value)))
      continue;
    if (max > 0 && next.length >= max) {
      isTruncated = true;
      break;
    }
    next.push(value);
  }
  const done = host.request(next, 'select-all');
  if (isTruncated) host.refuse('max', undefined);
  return done;
}
/** Executes applyInvert for WarButtonGroup. */
export function applyInvert(host: ButtonGroupHost): boolean {
  if (host.mode !== 'multiple') return false;
  const current = host.current();
  const next: unknown[] = [];
  for (const button of host.selectables()) {
    const value = host.buttonValue(button);
    const on = current.some((item) => sameValue(item, value));
    if (next.some((item) => sameValue(item, value))) continue;
    if (host.isBlocked(button) ? on : !on) next.push(value);
  }
  const { min, max } = host.limits();
  if (next.length < min || (max > 0 && next.length > max)) {
    host.refuse(next.length < min ? 'min' : 'max', undefined);
    return false;
  }
  return host.request(next, 'invert');
}
/** Executes applyReset for WarButtonGroup. */
export function applyReset(host: ButtonGroupHost): boolean {
  host.clearPersisted();
  if (host.mode === 'action') return false;
  return host.request(host.defaultList(), 'reset', 'api');
}
/** Executes applySelect for WarButtonGroup. */
export function applySelect(host: ButtonGroupHost, target: unknown): boolean {
  if (host.disabled || host.disabledByForm) return false;
  if (host.options !== undefined || host.pattern !== 'none') {
    host.syncManagedOptions();
  }
  if (host.pattern === 'pager' && typeof target === 'number') {
    return host.goToPage(target, 'api');
  }
  if (host.mode === 'action') return false;
  if (!host.defaultsApplied) {
    host.defaultsApplied = true;
    const given = host.value !== undefined || host.values !== undefined;
    host.initial = given ? host.fromProps() : [];
    host.selected = given ? host.initial : host.defaultList();
  }
  const wanted = Array.isArray(target)
    ? target
    : target === undefined || target === null
      ? []
      : [target];
  const valid = host.ordered(wanted);
  if (wanted.length > 0 && valid.length === 0) return false;
  const { min, max } = host.limits();
  if (valid.length < min) {
    host.refuse('min', valid[0]);
    return false;
  }
  if (max > 0 && valid.length > max) {
    host.refuse('max', valid[0]);
    return false;
  }
  return host.request(valid, 'api', 'api');
}
/** Executes focus for WarButtonGroup. */
export function focus(
  host: ButtonGroupHost,
  options?: FocusOptions & { index?: number; value?: unknown },
): void {
  if (!host.isConnected) return;
  const focusables = host
    .rovingElements()
    .filter((el) => !host.isElementDisabled(el));
  if (focusables.length === 0) return;

  let target: HTMLElement | undefined;
  if (options?.value !== undefined) {
    target = focusables.find(
      (el) =>
        el.localName === 'war-button' &&
        sameValue(host.buttonValue(el), options.value),
    );
  } else if (typeof options?.index === 'number') {
    const idx = Math.floor(options.index);
    if (Number.isFinite(idx) && idx >= 0 && idx < focusables.length) {
      target = focusables[idx];
    }
  } else if (host.isRoving && focusables[host.rovingIndex]) {
    target = focusables[host.rovingIndex];
  } else {
    target =
      focusables.find((el) => el.hasAttribute('data-war-group-selected')) ??
      focusables[0];
  }
  if (!target || !target.isConnected) return;
  if (host.isRoving) {
    const idx = host.rovingElements().indexOf(target);
    if (idx >= 0) {
      host.rovingIndex = idx;
      host.syncRoving();
    }
  }
  host.focusElement(target, options);
}
/** Computes getSelectedRange for WarButtonGroup. */
export function getSelectedRange(
  host: ButtonGroupHost,
): WarButtonGroupDateRange | null {
  if (host.pattern !== 'range') return null;
  const active = host.current()[0];
  const preset = typeof active === 'string' ? active : null;
  const button = host
    .buttons()
    .find((b) => sameValue(host.buttonValue(b), active));
  return resolveDateRange(
    preset,
    host.rangeStart,
    host.rangeEnd,
    undefined,
    host.localize.locale,
    button ? host.optionData.get(button) : undefined,
  );
}
