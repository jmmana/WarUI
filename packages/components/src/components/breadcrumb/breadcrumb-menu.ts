import { html, type TemplateResult } from 'lit';
import type { WarBreadcrumbItem } from './breadcrumb-types.js';

export { formatPath } from './breadcrumb-path-format.js';
export {
  SHORTCUTS,
  renderShortcutHelp,
  renderShortcutHelp as shortcutHelp,
} from './breadcrumb-shortcut-help.js';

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
