/** The list of keyboard shortcuts opened with `?`. */
import type { BreadcrumbHost } from '../breadcrumb-host.js';
import { renderShortcutHelp } from '../breadcrumb-shortcut-help.js';

/** Renders the shortcut list while it is open. */
export function render(host: BreadcrumbHost) {
  return renderShortcutHelp(host.shortcuts && host.isHelpOpen, (key) => host.getMessage(key));
}
