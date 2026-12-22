import { en } from '@warlockcode/warui-core/i18n/messages/breadcrumb';
import { html, nothing, type TemplateResult } from 'lit';
import type { WarBreadcrumbItem } from './war-breadcrumb.js';

/** Wraps the part of a label that matches the query in a mark. */
export function highlight(
  label: string,
  query: string,
): TemplateResult | string {
  const at = query ? label.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (at < 0) return label;
  return html`${label.slice(0, at)}<mark>${label.slice(at, at + query.length)}</mark>${label.slice(at + query.length)}`;
}

/** Keeps the entries whose label contains the query. */
export function filterEntries(
  entries: readonly WarBreadcrumbItem[],
  query: string,
): WarBreadcrumbItem[] {
  const needle = query.trim().toLowerCase();
  return needle
    ? entries.filter((entry) => entry.label.toLowerCase().includes(needle))
    : [...entries];
}

/** Text of a path in the chosen format. */
export function formatPath(
  items: readonly WarBreadcrumbItem[],
  format: 'text' | 'url' | 'markdown',
  separator: string,
): string {
  if (format === 'markdown')
    return items
      .map((item) => (item.href ? `[${item.label}](${item.href})` : item.label))
      .join(` ${separator} `);
  if (format === 'url')
    return (
      items
        .map((item) => item.href ?? '')
        .filter(Boolean)
        .at(-1) ?? ''
    );
  return items.map((item) => item.label).join(separator);
}

/** Keyboard help rows. */
export const SHORTCUTS: readonly [string, string][] = [
  ['F2', 'Edit path'],
  ['Alt+ArrowUp', 'Go to parent'],
  ['Alt+ArrowDown', 'Open menu of the focused step'],
  ['Alt+C', 'Copy path'],
  ['?', 'Show shortcuts'],
];

const SHORTCUT_KEYS: Readonly<Record<string, string>> = {
  F2: 'breadcrumbEdit',
  'Alt+ArrowUp': 'breadcrumbKeyParent',
  'Alt+ArrowDown': 'breadcrumbKeyMenu',
  'Alt+C': 'breadcrumbCopy',
  '?': 'breadcrumbKeyHelp',
};

/** Renders the keyboard help list, each action in the host's language. */
export function renderShortcutHelp(
  open: boolean,
  readText: (key: string) => string = (key) => en[key as keyof typeof en],
): TemplateResult | typeof nothing {
  return open
    ? html`<dl part="shortcut-help">
        ${SHORTCUTS.map(
          ([keys]) =>
            html`<dt><kbd>${keys}</kbd></dt>
              <dd>${readText(SHORTCUT_KEYS[keys]!)}</dd>`,
        )}
      </dl>`
    : nothing;
}

export { renderShortcutHelp as shortcutHelp };
