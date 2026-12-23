import type { ButtonGroupHost } from './button-group-host.js';
import type { WarButtonGroupSplitItem } from './button-group-toolbar.js';

/** Computes isWrapping for WarButtonGroup. */
export function isWrapping(host: ButtonGroupHost): boolean {
  return host.narrow && host.responsive === 'wrap';
}
/** Computes isStacked for WarButtonGroup. */
export function isStacked(host: ButtonGroupHost): boolean {
  return host.narrow && host.responsive === 'stack';
}
/** Computes getAxis for WarButtonGroup. */
export function getAxis(host: ButtonGroupHost): 'x' | 'y' {
  return host.orientation === 'vertical' || isStacked(host) ? 'y' : 'x';
}
/** Computes getTextDirection for WarButtonGroup. */
export function getTextDirection(host: ButtonGroupHost): 'ltr' | 'rtl' {
  if (host.direction === 'rtl') return 'rtl';
  const dir = host.closest('[dir]')?.getAttribute('dir')?.toLowerCase();
  return dir === 'rtl' ? 'rtl' : 'ltr';
}
/** Computes isJoined for WarButtonGroup. */
export function isJoined(host: ButtonGroupHost): boolean {
  return host.attached && !host.wrapping;
}
/** Executes getButtons for WarButtonGroup. */
export function getButtons(host: ButtonGroupHost): HTMLElement[] {
  return [...host.children].filter(
    (child): child is HTMLElement =>
      child.localName === 'war-button' && !child.hasAttribute('slot'),
  );
}
/** Executes getVisibleButtons for WarButtonGroup. */
export function getVisibleButtons(host: ButtonGroupHost): HTMLElement[] {
  return host
    .buttons()
    .filter(
      (button) =>
        !button.hidden &&
        !host.overflowed.has(button) &&
        !button.hasAttribute('data-war-group-windowed'),
    );
}
/** Computes hasMenuContent for WarButtonGroup. */
export function hasMenuContent(host: ButtonGroupHost): boolean {
  return host.querySelector(':scope > [slot="menu"]') !== null;
}
/** Computes computeSplitItems for WarButtonGroup. */
export function computeSplitItems(
  host: ButtonGroupHost,
): readonly WarButtonGroupSplitItem[] {
  if (!Array.isArray(host.splitMenu)) return [];
  return host.splitMenu.filter(
    (item: unknown): item is WarButtonGroupSplitItem =>
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as { label?: unknown }).label === 'string',
  );
}
/** Computes hasMenuTrigger for WarButtonGroup. */
export function hasMenuTrigger(host: ButtonGroupHost): boolean {
  return hasMenuContent(host) || computeSplitItems(host).length > 0;
}
/** Computes isRoving for WarButtonGroup. */
export function isRoving(host: ButtonGroupHost): boolean {
  return (
    host.roving || (host.toolbar && host.getAttribute('roving') !== 'false')
  );
}
/** Computes isShortcutsEnabled for WarButtonGroup. */
export function isShortcutsEnabled(host: ButtonGroupHost): boolean {
  if (host.getAttribute('shortcuts') === 'false') return false;
  return Boolean(host.shortcuts) || host.pattern === 'format';
}
/** Computes hasHeaderContent for WarButtonGroup. */
export function hasHeaderContent(host: ButtonGroupHost): boolean {
  return host.querySelector(':scope > [slot="header"]') !== null;
}
/** Computes hasTooltipContent for WarButtonGroup. */
export function hasTooltipContent(host: ButtonGroupHost): boolean {
  return host.querySelector(':scope > [slot="tooltip"]') !== null;
}
