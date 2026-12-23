import type { ButtonGroupHost } from './button-group-host.js';
import { sameValue } from './group-selection.js';
import {
  type WarButtonGroupDateRange,
  resolveDateRange,
} from './button-group-toolbar.js';
import { syncManagedOptions, applyGoToPage, getRovingElements } from './button-group-options-range.js';
import { getT } from './button-group-locale-formatting.js';
import { limits, buttonValue, getSelectables, getOrdered } from './button-group-value-queries.js';
import { getFromProps, getDefaultList, isBlocked } from './button-group-mixed-selection.js';
import { emitSay, applyRefuse } from './button-group-selection-actions.js';
import { isElementDisabled, focusElement, syncRoving } from './button-group-roving-keyboard.js';

/** Executes applyClear for WarButtonGroup. */
export function applyClear(host: ButtonGroupHost): boolean {
  if (host.mode === 'action' || host.current().length === 0) return false;
  if (limits(host).min > 0) {
    applyRefuse(host, 'min', undefined);
    return false;
  }
  const done = host.request([], 'clear');
  if (done && !host.controlled) emitSay(host, getT(host, 'selectionCleared'));
  return done;
}
/** Executes applySelectAll for WarButtonGroup. */
export function applySelectAll(host: ButtonGroupHost): boolean {
  if (host.mode !== 'multiple') return false;
  const current = host.current();
  const next = [...current];
  const { max } = limits(host);
  let isTruncated = false;
  for (const button of getSelectables(host)) {
    const value = buttonValue(host, button);
    if (isBlocked(host, button) || next.some((item) => sameValue(item, value)))
      continue;
    if (max > 0 && next.length >= max) {
      isTruncated = true;
      break;
    }
    next.push(value);
  }
  const done = host.request(next, 'select-all');
  if (isTruncated) applyRefuse(host, 'max', undefined);
  return done;
}
/** Executes applyInvert for WarButtonGroup. */
export function applyInvert(host: ButtonGroupHost): boolean {
  if (host.mode !== 'multiple') return false;
  const current = host.current();
  const next: unknown[] = [];
  for (const button of getSelectables(host)) {
    const value = buttonValue(host, button);
    const on = current.some((item) => sameValue(item, value));
    if (next.some((item) => sameValue(item, value))) continue;
    if (isBlocked(host, button) ? on : !on) next.push(value);
  }
  const { min, max } = limits(host);
  if (next.length < min || (max > 0 && next.length > max)) {
    applyRefuse(host, next.length < min ? 'min' : 'max', undefined);
    return false;
  }
  return host.request(next, 'invert');
}
/** Executes applyReset for WarButtonGroup. */
export function applyReset(host: ButtonGroupHost): boolean {
  host.clearPersisted();
  if (host.mode === 'action') return false;
  return host.request(getDefaultList(host), 'reset', 'api');
}
/** Executes applySelect for WarButtonGroup. */
export function applySelect(host: ButtonGroupHost, target: unknown): boolean {
  if (host.disabled || host.disabledByForm) return false;
  if (host.options !== undefined || host.pattern !== 'none') {
    syncManagedOptions(host);
  }
  if (host.pattern === 'pager' && typeof target === 'number') {
    return applyGoToPage(host, target, 'api');
  }
  if (host.mode === 'action') return false;
  if (!host.defaultsApplied) {
    host.defaultsApplied = true;
    const given = host.value !== undefined || host.values !== undefined;
    host.initial = given ? getFromProps(host) : [];
    host.selected = given ? host.initial : getDefaultList(host);
  }
  const wanted = Array.isArray(target)
    ? target
    : target === undefined || target === null
      ? []
      : [target];
  const valid = getOrdered(host, wanted);
  if (wanted.length > 0 && valid.length === 0) return false;
  const { min, max } = limits(host);
  if (valid.length < min) {
    applyRefuse(host, 'min', valid[0]);
    return false;
  }
  if (max > 0 && valid.length > max) {
    applyRefuse(host, 'max', valid[0]);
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
  const focusables = getRovingElements(host)
    .filter((el) => !isElementDisabled(host, el));
  if (focusables.length === 0) return;

  let target: HTMLElement | undefined;
  if (options?.value !== undefined) {
    target = focusables.find(
      (el) =>
        el.localName === 'war-button' &&
        sameValue(buttonValue(host, el), options.value),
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
    const idx = getRovingElements(host).indexOf(target);
    if (idx >= 0) {
      host.rovingIndex = idx;
      syncRoving(host);
    }
  }
  focusElement(host, target, options);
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
    .find((b) => sameValue(buttonValue(host, b), active));
  return resolveDateRange(
    preset,
    host.rangeStart,
    host.rangeEnd,
    undefined,
    host.localize.locale,
    button ? host.optionData.get(button) : undefined,
  );
}
