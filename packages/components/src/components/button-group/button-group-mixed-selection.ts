import type { ButtonGroupHost } from './button-group-host.js';
import { sameValue, serialize } from './group-selection.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import type { WarButtonGroup } from './war-button-group.js';
import { getVisibleButtons } from './button-group-layout-state.js';
import { applyMark } from './button-group-overflow-fit.js';
import { limits, buttonValue, isLink } from './button-group-value-queries.js';

/** Executes getFromProps for WarButtonGroup. */
export function getFromProps(host: ButtonGroupHost): unknown[] {
  if (host.mode === 'single') {
    return host.value === undefined || host.value === null ? [] : [host.value];
  }
  if (host.mode === 'multiple') {
    if (Array.isArray(host.values)) return [...host.values];
    return host.value === undefined || host.value === null ? [] : [host.value];
  }
  return [];
}
/** Executes getDefaultList for WarButtonGroup. */
export function getDefaultList(host: ButtonGroupHost): unknown[] {
  const single =
    host.defaultValue === undefined || host.defaultValue === null
      ? undefined
      : [host.defaultValue];
  const list =
    host.mode === 'multiple' ? (host.defaultValues ?? single) : single;
  return list ? [...list] : [...host.initial];
}
/** Computes applyClearVisible for WarButtonGroup. */
export function applyClearVisible(host: ButtonGroupHost): boolean {
  return (
    host.clearable &&
    host.mode !== 'action' &&
    limits(host).min === 0 &&
    host.current().length > 0
  );
}
/** Executes isBlocked for WarButtonGroup. */
export function isBlocked(host: ButtonGroupHost, button: HTMLElement): boolean {
  return (
    button.hasAttribute('disabled') ||
    button.hasAttribute('soft-disabled') ||
    button.hasAttribute('loading')
  );
}
/** Executes applyUnmanage for WarButtonGroup. */
export function applyUnmanage(host: ButtonGroupHost, button: HTMLElement): void {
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
/** Executes isMixedValue for WarButtonGroup. */
export function isMixedValue(
  host: ButtonGroupHost,
  button: HTMLElement,
  value: unknown,
): boolean {
  if (button.hasAttribute('data-war-group-option-mixed')) return true;
  return (
    Array.isArray(host.mixedValues) &&
    host.mixedValues.some((item) => sameValue(item, value))
  );
}
/** Executes applyMixedBase for WarButtonGroup. */
export function applyMixedBase(
  host: ButtonGroupHost,
  button: HTMLElement,
  mixed: boolean,
): void {
  const syncBase = (): void => {
    const base = button.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
    if (!base) return;
    if (mixed) base.setAttribute('aria-pressed', 'mixed');
    else if (base.getAttribute('aria-pressed') === 'mixed') {
      base.removeAttribute('aria-pressed');
    }
  };
  syncBase();
  const updatable = button as HTMLElement & {
    updateComplete?: Promise<boolean>;
  };
  if (mixed && updatable.updateComplete) {
    void updatable.updateComplete.then(() => {
      if (button.hasAttribute('data-war-group-mixed')) syncBase();
    });
  }
}
/** Executes syncSelection for WarButtonGroup. */
export function syncSelection(
  host: ButtonGroupHost,
  buttons: HTMLElement[],
): void {
  if (host.mode === 'action') {
    for (const button of buttons) applyUnmanage(host, button);
    return;
  }
  const picked = host.current();
  const seen: unknown[] = [];
  for (const button of buttons) {
    if (isLink(host, button)) {
      applyUnmanage(host, button);
      continue;
    }
    if (
      host.pattern === 'pager' &&
      button.hasAttribute('data-war-group-pager-nav') &&
      button.getAttribute('data-war-group-pager-nav') !== 'page'
    ) {
      applyUnmanage(host, button);
      continue;
    }
    computeValue(host, button, seen, picked);
  }
}
/** Computes value for syncSelection. */
function computeValue(host: ButtonGroupHost, button: HTMLElement, seen: unknown[], picked: unknown[]) {
  const value = buttonValue(host, button);
  const first = !seen.some((item) => sameValue(item, value));
  seen.push(value);
  if (!first)
    devWarn(
      'war-button-group',
      `duplicate button value "${serialize(value)}" is ignored.`,
      (host.constructor as unknown as typeof WarButtonGroup).development ||
      isDevMode()
    );
  const on = first && picked.some((item) => sameValue(item, value));
  const mixed = first && !on && isMixedValue(host, button, value);
  if (mixed) {
    button.removeAttribute('pressed');
    button.removeAttribute('data-war-group-selected');
    if (!button.hasAttribute('data-war-group-pressed')) {
      button.setAttribute('data-war-group-pressed', '');
    }
    button.setAttribute('data-war-group-mixed', '');
    button.setAttribute('aria-pressed', 'mixed');
    applyMixedBase(host, button, true);
    setCheck(host, button, false);
  } else {
    button.removeAttribute('data-war-group-mixed');
    button.removeAttribute('aria-pressed');
    applyMixedBase(host, button, false);
    if (button.getAttribute('pressed') !== String(on)) {
      button.setAttribute('pressed', String(on));
    }
    if (!button.hasAttribute('data-war-group-pressed')) {
      button.setAttribute('data-war-group-pressed', '');
    }
    applyMark(host, button, 'data-war-group-selected', on);
    setCheck(host, button, on && host.indicator === 'check' && !host.iconOnly);
  }
}

/** Executes setCheck for WarButtonGroup. */
export function setCheck(
  host: ButtonGroupHost,
  button: HTMLElement,
  on: boolean,
): void {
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
/** Executes applyPlaceIndicator for WarButtonGroup. */
export function applyPlaceIndicator(host: ButtonGroupHost): void {
  const bar = host.shadowRoot?.querySelector<HTMLElement>('[part="indicator"]');
  const group = host.shadowRoot?.querySelector<HTMLElement>('[part="group"]');
  if (!bar || !group) return;
  const target = getVisibleButtons(host)
    .find((button) => button.hasAttribute('data-war-group-selected'));
  bar.toggleAttribute('data-empty', !target);
  if (!target) {
    host.indicatorVars = null;
    return;
  }
  host.layoutReadCount += 1;
  const box = group.getBoundingClientRect();
  const rect = target.getBoundingClientRect();
  const coords = {
    x: `${rect.left - box.left}px`,
    y: `${rect.top - box.top}px`,
    w: `${rect.width}px`,
    h: `${rect.height}px`,
  };
  host.indicatorVars = coords;
  if (!host.nonce) {
    bar.style.setProperty('--war-indicator-x', coords.x);
    bar.style.setProperty('--war-indicator-y', coords.y);
    bar.style.setProperty('--war-indicator-w', coords.w);
    bar.style.setProperty('--war-indicator-h', coords.h);
  }
}
