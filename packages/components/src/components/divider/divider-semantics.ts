import { syncDecorative } from '../../base/decorative.js';
import { enumOr } from '../../base/variants.js';
import { CONTEXT_PRESETS } from './divider-contexts.js';
import { devWarn } from '../../base/dev-warn.js';
import type { WarDividerAnnounceLevel, WarDividerTextAlternative, WarDividerKeyBinding, WarDividerKeyboardAlternative } from './divider-types.js';
import { ANNOUNCE_LEVELS, TEXT_ALTERNATIVES, MOTIONS, WAR_DIVIDER_KEYMAP, LINE_STYLES, SPACINGS } from './divider-constants.js';
import type { DividerHost } from './divider-host.js';
import type { WarDivider } from './war-divider.js';

/** Computes contextDecorative for WarDivider. */
export function contextDecorative(host: DividerHost): boolean {
  const preset = host.resolvedContext
    ? CONTEXT_PRESETS[host.resolvedContext]
    : undefined;
  return !host.resizable && preset?.role === 'none';
}

/** Executes applyRole for WarDivider. */
export function applyRole(host: DividerHost): void {
  const decorative = host.contextDecorative;
  if (host.autoRole)
    host.setAttribute('role', decorative ? 'none' : 'separator');
  if (decorative) host.removeAttribute('aria-orientation');
  else host.setAttribute('aria-orientation', host.resolvedOrientation);
  if (host.resizable) {
    const { min, max } = host.limits;
    host.setAttribute('aria-valuenow', String(host.resolvedValue));
    host.setAttribute('aria-valuemin', String(min));
    host.setAttribute('aria-valuemax', String(max));
    if (host.autoTabindex) host.setAttribute('tabindex', '0');
  } else {
    for (const name of ['aria-valuenow', 'aria-valuemin', 'aria-valuemax'])
      host.removeAttribute(name);
    if (host.autoTabindex) host.removeAttribute('tabindex');
  }
}

/** Executes syncScope for WarDivider. */
export function syncScope(host: DividerHost, name: string, value: string | undefined, allowed: readonly string[],): void {
  const valid = enumOr(value, allowed, undefined);
  if (valid) host.setAttribute(name, valid);
  else host.removeAttribute(name);
}

/** Computes resolvedAnnounceLevel for WarDivider. */
export function resolvedAnnounceLevel(host: DividerHost): WarDividerAnnounceLevel {
  return enumOr(host.announceLevel, ANNOUNCE_LEVELS, 'minimal');
}

/** Computes resolvedTextAlternative for WarDivider. */
export function resolvedTextAlternative(host: DividerHost): WarDividerTextAlternative {
  return enumOr(host.textAlternative, TEXT_ALTERNATIVES, 'none');
}

/** Computes resolvedMotion for WarDivider. */
export function resolvedMotion(host: DividerHost): 'reduce' | 'full' {
  if (host.animateUpdates === false) return 'reduce';
  const motion = enumOr(host.motion, MOTIONS, 'auto');
  if (motion !== 'auto') return motion;
  const query = host.ownerDocument.defaultView?.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  );
  return query?.matches ? 'reduce' : 'full';
}

/** Computes accessibleName for WarDivider. */
export function accessibleName(host: DividerHost): string {
  return host.resolvedName;
}

/** Computes keymap for WarDivider. */
export function keymap(host: DividerHost): readonly WarDividerKeyBinding[] {
  return WAR_DIVIDER_KEYMAP.filter(
    (binding) =>
      binding.control === 'any' ||
      (binding.control === 'toggle' && host.collapsible && host.labelled) ||
      (binding.control === 'action' && Boolean(host.action)) ||
      (binding.control === 'tooltip' && host.tooltip !== ''),
  );
}

/** Computes keymapHelp for WarDivider. */
export function keymapHelp(host: DividerHost): string {
  return host.keymap
    .map((binding) => `${binding.key}: ${binding.description}`)
    .join('\n');
}

/** Computes keyboardAlternatives for WarDivider. */
export function keyboardAlternatives(host: DividerHost): readonly WarDividerKeyboardAlternative[] {
  const list: WarDividerKeyboardAlternative[] = [];
  if (host.collapsible && host.labelled)
    list.push({
      pointer: 'Click the label to expand or collapse',
      alternative:
        'Focus the toggle button and press Enter or Space, or call toggle()',
      control: 'toggle',
    });
  if (host.action)
    list.push({
      pointer: 'Click the action button',
      alternative:
        'Focus the action button and press Enter or Space, or call triggerAction()',
      control: 'action',
    });
  if (host.tooltip)
    list.push({
      pointer: 'Hover the label to read the details',
      alternative:
        'Focus the control (show-on-focus) or read the description; Escape dismisses',
      control: 'tooltip',
    });
  return list;
}

/** Executes describe for WarDivider. */
export function describe(host: DividerHost): string {
  const items = host.visibleItems;
  const orientation = host.resolvedOrientation;
  const style = enumOr(host.lineStyle, LINE_STYLES, 'solid');
  const spacing = enumOr(host.spacing, SPACINGS, 'none');
  const text = host.labelText.trim();
  const parts = [
    `${orientation} ${style} divider`,
    items.length > 0
      ? `${items.length} item${items.length === 1 ? '' : 's'}`
      : text
        ? `label "${text}"`
        : 'no label',
    spacing === 'none' ? 'no spacing' : `${spacing} spacing`,
  ];
  if (host.collapsible && host.labelled)
    parts.push(host.expanded ? 'expanded' : 'collapsed');
  if (host.loading) parts.push('loading');
  let sentence = parts.join(', ');
  sentence = `${sentence[0]?.toUpperCase() ?? ''}${sentence.slice(1)}.`;
  return host.tooltip ? `${sentence} Details: ${host.tooltip}` : sentence;
}

/** Executes labelledByText for WarDivider. */
export function labelledByText(host: DividerHost): string {
  const ids = (host.getAttribute('aria-labelledby') ?? '')
    .split(/\s+/)
    .filter(Boolean);
  const root = host.getRootNode() as Document | ShadowRoot;
  return ids
    .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
    .filter(Boolean)
    .join(' ');
}

/** Executes resolveName for WarDivider. */
export function resolveName(host: DividerHost): string {
  if (host.decorative || host.contextDecorative) {
    host.nameStripped = true;
    host.lastWritten = null;
    return '';
  }
  const current = host.getAttribute('aria-label');
  if (current !== null && current !== host.lastWritten)
    host.authorLabel = current;
  else if (current === null && !host.nameStripped) host.authorLabel = null;
  host.nameStripped = false;
  return (
    host.labelledByText() ||
    host.authorLabel?.trim() ||
    host.labelText.trim() ||
    ''
  );
}

/** Executes syncSemantics for WarDivider. */
export function syncSemantics(host: DividerHost): void {
  const name = host.resolveName();
  const items = host.visibleItems.length > 0;
  const decorative = host.decorative || host.contextDecorative;
  host.resolvedName = name;
  const authorRole = host.autoRole ? null : host.getAttribute('role');
  syncDecorative(host, decorative, {
    role: items ? 'list' : 'separator',
    label: name,
  });
  if (authorRole) host.setAttribute('role', authorRole);
  if (!decorative) host.lastWritten = name || null;
  if (!decorative && !items)
    host.setAttribute('aria-orientation', host.resolvedOrientation);
  else host.removeAttribute('aria-orientation');
  if (decorative) host.removeAttribute('aria-description');
  else host.setAttribute('aria-description', host.describe());
  if (!decorative && name === '' && !host.hasSlotted) {
    if (!host.warnedName) {
      host.warnedName = true;
      devWarn(
        'war-divider',
        'no accessible name: set label, aria-label or aria-labelledby, or set decorative.',
      );
    }
  } else host.warnedName = false;
  if (host.loading) host.setAttribute('aria-busy', 'true');
  else host.removeAttribute('aria-busy');
}
