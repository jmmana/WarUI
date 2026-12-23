import type { BreadcrumbHost } from './breadcrumb-host.js';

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
