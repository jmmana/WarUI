import { syncStateAttributes } from '../../base/states.js';
import { CHIP_STATES } from './chip-constants.js';
import type { WarChipState } from './chip-types.js';
import { resolveChipUrl, getChipSafeUrl } from './chip-url.js';
import type { WarChipHost } from './chip-host.js';

/** Get chip focus target. */
export function getChipFocusTarget(host: WarChipHost): HTMLElement | null {
  const candidates =
    host.shadowRoot?.querySelectorAll<HTMLElement>(
      '[part="control"], [part="remove"]',
    ) ?? [];
  for (const element of candidates) {
    const usable =
      (element.localName === 'button' &&
        !(element as HTMLButtonElement).disabled) ||
      (element.localName === 'a' &&
        element.hasAttribute('href') &&
        element.getAttribute('aria-disabled') !== 'true');
    if (usable) return element;
  }
  return null;
}

/** The styling states that currently apply, in a stable order. */
export function getChipStates(host: WarChipHost): WarChipState[] {
  const active: Record<WarChipState, boolean> = {
    selected: host.selected,
    disabled: isChipDisabled(host),
    readonly: host.isReadonly,
    invalid: isChipInvalid(host),
    empty: !host.label.trim() && !host.textContent?.trim(),
  };
  return CHIP_STATES.filter((state) => active[state]);
}

/** Sync chip scope. */
export function syncChipScope(
  host: WarChipHost,
  attribute: string,
  value: string | undefined,
): void {
  if (value !== undefined) {
    host.setAttribute(attribute, value);
    host.managedScope.add(attribute);
  } else if (host.managedScope.delete(attribute)) {
    host.removeAttribute(attribute);
  }
}

/** Sync chip states. */
export function syncChipStates(host: WarChipHost): void {
  syncStateAttributes(host, host.internals, getChipStates(host), CHIP_STATES);
}

/** True when the chip toggles `selected` on activation. */
export function isChipSelectable(host: WarChipHost): boolean {
  return (
    host.selectable ||
    host.groupSelectable ||
    host.variant === 'filter' ||
    host.variant === 'choice'
  );
}

/** True when the chip or its group is disabled. */
export function isChipDisabled(host: WarChipHost): boolean {
  return (
    host.disabled ||
    host.groupDisabled ||
    ((host.disableEmpty || host.groupDisableEmpty) && host.count === 0)
  );
}

/** True when `invalid` is set or the value does not match `pattern`. */
export function isChipInvalid(host: WarChipHost): boolean {
  if (host.invalid || host.error) return true;
  if (!host.pattern) return false;
  try {
    return !new RegExp(host.pattern, 'u').test(host.resolvedValue);
  } catch {
    return false;
  }
}

/** Get chip safe href. */
export function getChipSafeHref(host: WarChipHost): string | undefined {
  return getChipSafeUrl(host.href, host.ownerDocument);
}

/** Is chip external. */
export function isChipExternal(host: WarChipHost): boolean {
  if (host.target === '_blank') return true;
  const href = getChipSafeHref(host);
  if (!href) return false;
  const url = resolveChipUrl(href, host.ownerDocument);
  if (!url || !['http:', 'https:'].includes(url.protocol)) return false;
  const origin = host.ownerDocument.defaultView?.location.origin;
  return url.origin !== origin;
}

/** The focusable native control; null for static or disabled chips. */
export function getChipFocusableControl(host: WarChipHost): HTMLElement | null {
  return host.renderRoot.querySelector<HTMLElement>(
    'button[part="control"]:not(:disabled), a[part="control"][href]',
  );
}

/** Get chip first focusable. */
export function getChipFirstFocusable(host: WarChipHost): HTMLElement | null {
  return (
    host.renderRoot?.querySelector<HTMLElement>(
      'button[part=control]:not(:disabled), a[part=control][href], span[part=control][tabindex="0"], [part=remove]:not(:disabled), [part=undo]',
    ) ?? null
  );
}

/** Is chip interactive. */
export function isChipInteractive(host: WarChipHost): boolean {
  return (
    host.clickable ||
    isChipSelectable(host) ||
    host.variant === 'suggestion' ||
    getChipSafeHref(host) !== undefined
  );
}
