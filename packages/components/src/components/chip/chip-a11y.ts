import { WarUITestMode } from '../../base/dev-warn.js';
import { VARIANT_NAMES } from './chip-constants.js';
import type { WarChipKeyBinding } from './chip-types.js';
import { CHIP_KEYMAP, formatChipKeyName } from './chip-keymap.js';
import {
  isChipSelectable,
  isChipDisabled,
  isChipInvalid,
  getChipSafeHref,
  isChipExternal,
  isChipInteractive,
} from './chip-state.js';
import { hasChipTooltip, getChipTooltipText } from './chip-tooltip.js';
import type { WarChipHost } from './chip-host.js';

/** The accessible name: `aria-labelledby`, `aria-label`, `label`, status, then text content. */
export function getChipAccessibleName(host: WarChipHost): string {
  return (
    getChipIdsText(host, host.ariaLabelledbyIds) ||
    host.ariaLabelText?.trim() ||
    host.label.trim() ||
    host.status ||
    (host.textContent ?? '').trim()
  );
}

/** Short description linked by `aria-describedby`: purpose, actions and referenced text. */
export function getChipAccessibleDescription(host: WarChipHost): string {
  const parts: string[] = [];
  if (host.variant !== 'default') parts.push(`${VARIANT_NAMES[host.variant]}.`);
  for (const binding of getChipKeymap(host)) {
    if (binding.action === 'remove')
      parts.push(
        `${formatChipKeyLabel(host, binding)} ${binding.description}.`,
      );
  }
  const referenced = getChipIdsText(host, host.ariaDescribedbyIds);
  if (referenced) parts.push(referenced);
  return parts.join(' ');
}

/**
 * Full text form of the chip: kind, name, state and keys. It always matches
 * the visual state because it is built from the same properties.
 */
export function formatChipDescription(host: WarChipHost): string {
  const name = getChipAccessibleName(host);
  const kind = VARIANT_NAMES[host.variant] ?? 'Chip';
  const head = name ? `${kind} "${name}"` : kind;
  const parts: string[] = [];
  if (isChipSelectable(host))
    parts.push(host.selected ? 'selected' : 'not selected');
  if (host.status) parts.push(`status ${host.status}`);
  if (host.count !== undefined) parts.push(`count ${host.count}`);
  if (getChipSafeHref(host) !== undefined)
    parts.push(
      `link to ${getChipSafeHref(host)}${isChipExternal(host) ? ` (${host.externalLabel})` : ''}`,
    );
  if (isChipInvalid(host)) parts.push('invalid');
  if (isChipDisabled(host)) parts.push('disabled');
  else if (host.isReadonly) parts.push('read-only');
  if (host.reason && (isChipDisabled(host) || host.isReadonly))
    parts.push(host.reason);
  if (hasChipTooltip(host)) {
    const tipText = getChipTooltipText(host);
    if (tipText) parts.push(`details: ${tipText}`);
  }
  const state = parts.length ? `: ${parts.join(', ')}` : '';
  const keys = getChipKeyHelp(host);
  return `${head}${state}.${keys ? ` ${keys}` : ''}`;
}

/** The keys that apply to this chip in its current state (see `CHIP_KEYMAP`). */
export function getChipKeymap(host: WarChipHost): readonly WarChipKeyBinding[] {
  const operable = !isChipDisabled(host) && !host.isReadonly;
  return CHIP_KEYMAP.map((binding) =>
    binding.action === 'remove'
      ? { ...binding, keys: host.removeKeys }
      : binding,
  ).filter((binding) => {
    switch (binding.action) {
      case 'activate':
        return isChipInteractive(host) && operable;
      case 'remove':
        return host.canRemove && operable && host.removeKeys.length > 0;
      default:
        return hasChipTooltip(host);
    }
  });
}

/** Format chip key label. */
export function formatChipKeyLabel(
  host: WarChipHost,
  binding: WarChipKeyBinding,
): string {
  return binding.keys.map(formatChipKeyName).join(' or ');
}

/** Help text listing every key, for help screens and descriptions. */
export function getChipKeyHelp(host: WarChipHost): string {
  return getChipKeymap(host)
    .map(
      (binding) =>
        `${formatChipKeyLabel(host, binding)} ${binding.description}.`,
    )
    .join(' ');
}

/** Every pointer-only action with the keys that replace it. */
export function getChipKeyboardAlternatives(host: WarChipHost): readonly {
  pointerAction: string;
  keys: readonly string[];
  label: string;
}[] {
  return getChipKeymap(host).map((binding) => ({
    pointerAction: binding.pointerAction,
    keys: binding.keys.map(formatChipKeyName),
    label: `${formatChipKeyLabel(host, binding)} ${binding.description}`,
  }));
}

/** Name, value, position and state of the chip, as exposed to assistive technology. */
export function getChipItemState(host: WarChipHost): {
  name: string;
  value: string;
  position: number | undefined;
  size: number | undefined;
  role: string;
  selected: boolean;
  disabled: boolean;
  readonly: boolean;
} {
  const number = (name: string): number | undefined => {
    const value = Number(host.getAttribute(name));
    return Number.isInteger(value) && value > 0 ? value : undefined;
  };
  return {
    name: getChipAccessibleName(host),
    value: host.resolvedValue,
    position: number('aria-posinset'),
    size: number('aria-setsize'),
    role:
      host.variant === 'choice'
        ? 'radio'
        : getChipSafeHref(host)
          ? 'link'
          : isChipInteractive(host)
            ? 'button'
            : 'text',
    selected: host.selected,
    disabled: isChipDisabled(host),
    readonly: host.isReadonly,
  };
}

/** Get chip ids text. */
export function getChipIdsText(
  host: WarChipHost,
  ids: string | null | undefined,
): string {
  if (!ids) return '';
  const root = host.getRootNode() as Partial<Document>;
  if (typeof root.getElementById !== 'function') return '';
  return ids
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
    .filter(Boolean)
    .join(' ');
}

/** True when animations are off: `animated="false"`, `motion="reduce"`, test instantTransitions, or `auto` with the system preference. */
export function isChipMotionReduced(host: WarChipHost): boolean {
  if (!host.animated) return true;
  if (WarUITestMode.instantTransitions) return true;
  if (host.motion === 'reduce') return true;
  if (host.motion === 'full') return false;
  const win = host.ownerDocument.defaultView;
  return (
    typeof win?.matchMedia === 'function' &&
    win.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/** Get chip position. */
export function getChipPosition(host: WarChipHost): string {
  const { position, size } = getChipItemState(host);
  return position && size ? `${position} of ${size}` : '';
}
