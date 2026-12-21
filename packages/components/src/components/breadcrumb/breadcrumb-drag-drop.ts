import type { BreadcrumbHost } from './breadcrumb-host.js';
import type { WarBreadcrumbItem } from './breadcrumb-types.js';

/** Executes onDrop for WarBreadcrumb. */
export function handleDrop(host: BreadcrumbHost, event: DragEvent, item: WarBreadcrumbItem, index: number,): void {
  host.dropOver = -1;
  const types = Array.from(event.dataTransfer?.types ?? []);
  if (!canAcceptDrop(host, types)) return;
  event.preventDefault();
  host.emit('breadcrumb-drop', {
    item,
    index,
    types,
    data: event.dataTransfer?.getData(types[0] ?? 'text/plain') ?? '',
  });
  host.requestUpdate();
}

/** Executes acceptsDrop for WarBreadcrumb. */
export function canAcceptDrop(host: BreadcrumbHost, types: readonly string[]): boolean {
  return (
    !host.acceptTypes.length ||
    types.some((type) => host.acceptTypes.includes(type))
  );
}
