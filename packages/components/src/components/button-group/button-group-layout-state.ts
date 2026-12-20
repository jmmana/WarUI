import type { ButtonGroupHost } from './button-group-host.js';
import type { WarButtonGroupSplitItem } from './button-group-toolbar.js';

/** Computes wrapping for WarButtonGroup. */
export function wrapping(host: ButtonGroupHost): boolean {
  return host.narrow && host.responsive === 'wrap';
}
/** Computes stacked for WarButtonGroup. */
export function stacked(host: ButtonGroupHost): boolean {
  return host.narrow && host.responsive === 'stack';
}
/** Computes axis for WarButtonGroup. */
export function axis(host: ButtonGroupHost): 'x' | 'y' {
  return host.orientation === 'vertical' || host.stacked ? 'y' : 'x';
}
/** Computes textDirection for WarButtonGroup. */
export function textDirection(host: ButtonGroupHost): 'ltr' | 'rtl' {
  if (host.direction === 'rtl') return 'rtl';
  const dir = host.closest('[dir]')?.getAttribute('dir')?.toLowerCase();
  return dir === 'rtl' ? 'rtl' : 'ltr';
}
/** Computes joined for WarButtonGroup. */
export function joined(host: ButtonGroupHost): boolean {
  return host.attached && !host.wrapping;
}
/** Executes buttons for WarButtonGroup. */
export function buttons(host: ButtonGroupHost): HTMLElement[] {
  return [...host.children].filter(
    (child): child is HTMLElement =>
      child.localName === 'war-button' && !child.hasAttribute('slot'),
  );
}
/** Executes visibleButtons for WarButtonGroup. */
export function visibleButtons(host: ButtonGroupHost): HTMLElement[] {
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
/** Computes splitItems for WarButtonGroup. */
export function splitItems(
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
  return host.hasMenuContent || host.splitItems.length > 0;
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
