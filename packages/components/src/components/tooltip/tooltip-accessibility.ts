/** Accessible-name, key map and change-summary helpers for WarTooltip. */

export interface WarTooltipKey {
  key: string;
  action: string;
  description: string;
}

export interface WarTooltipKeyboardAlternative {
  pointer: string;
  key: string;
  description: string;
}

export interface WarTooltipDescription {
  role: 'tooltip' | 'dialog';
  name: string;
  description: string;
  text: string;
}

export interface WarTooltipItem {
  name: string;
  value: string;
  position: number;
  size: number;
  open: boolean;
}

export interface TooltipSnapshot {
  text: string;
  title: string;
  type: string;
}

const text = (node: Element | null): string =>
  (node?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Computes a simplified accessible name: labelledby, label, content, then title. */
export function accessibleName(element: HTMLElement | undefined): string {
  if (!element) return '';
  const root = element.getRootNode() as Document | ShadowRoot;
  const labelled = (element.getAttribute('aria-labelledby') ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .map((id) => text(root.getElementById?.(id) ?? null))
    .filter(Boolean)
    .join(' ');
  return (
    labelled ||
    element.getAttribute('aria-label')?.trim() ||
    text(element) ||
    element.getAttribute('alt')?.trim() ||
    element.getAttribute('title')?.trim() ||
    ''
  );
}

/** True unless running under an explicit production `NODE_ENV`. */
export function isTooltipDev(): boolean {
  const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } })
    .process?.env;
  return env?.NODE_ENV !== 'production';
}

/** Shortens a value for spoken summaries. */
export function brief(value: string, max = 60): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

/** Lists the tooltips that share a non-empty group, in document order. */
export function groupMembers<T extends Element>(host: T, group: string): T[] {
  if (!group) return [host];
  const root = host.getRootNode() as Document | ShadowRoot;
  return Array.from(root.querySelectorAll<T>(host.localName)).filter(
    (element) => 'group' in element && element.group === group,
  );
}
