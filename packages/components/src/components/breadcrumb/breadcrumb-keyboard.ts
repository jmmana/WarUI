import type { BreadcrumbHost } from './breadcrumb-host.js';
import { openItemMenu } from './breadcrumb-menu-actions.js';

/** Handles onListKey callback for WarBreadcrumb. */
export function handleListKeydown(host: BreadcrumbHost, event: KeyboardEvent): void {
  if (host.keyboard !== 'roving') return;
  const links = Array.from(
    host.renderRoot.querySelectorAll<HTMLElement>(
      'ol a[part="link"], ol [part="ellipsis"]',
    ),
  );
  const at = links.indexOf(event.target as HTMLElement);
  if (at < 0) return;
  const rtl = host.keyDirection === 'logical' && host.direction === 'rtl';
  const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  const next =
    event.key === forward
      ? at + 1
      : event.key === back
        ? at - 1
        : event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? links.length - 1
            : -1;
  if (next < 0) return;
  event.preventDefault();
  links[(next + links.length) % links.length]?.focus();
}

/** Executes onShortcut for WarBreadcrumb. */
export function handleShortcut(host: BreadcrumbHost, event: KeyboardEvent): void {
  const target = event.composedPath()[0];
  if (target instanceof HTMLInputElement) return;
  if (event.key === 'F2' && host.editable) {
    event.preventDefault();
    host.startEdit();
  } else if (event.altKey && event.key.toLowerCase() === 'c') {
    event.preventDefault();
    void host.copyPath();
  } else if (event.key === '?') {
    host.isHelpOpen = !host.isHelpOpen;
    host.requestUpdate();
  } else if (event.altKey && event.key === 'ArrowDown') {
    const items = host.trail;
    const index = Math.max(
      0,
      items.findIndex(
        (item) => item.siblings?.length || item.children?.length,
      ),
    );
    const item = items[index];
    if (item) {
      event.preventDefault();
      void openItemMenu(host, index, item.children?.length ? 'children' : 'siblings');
    }
  }
}

/** Executes onEditKey for WarBreadcrumb. */
export function handleEditKeydown(host: BreadcrumbHost, event: KeyboardEvent): void {
  if (event.key === 'Enter') {
    event.preventDefault();
    const path = host.draft;
    const segments = path.split(host.pathSeparator).filter(Boolean);
    host.isEditing = false;
    host.requestUpdate();
    host.emit('breadcrumb-path-change', { path, segments });
  } else if (event.key === 'Escape') {
    host.isEditing = false;
    host.requestUpdate();
  } else if (event.key === 'Tab' && host.suggestionList[0]) {
    event.preventDefault();
    host.draft = host.suggestionList[0];
    host.suggestionList = [];
    host.requestUpdate();
  }
}
