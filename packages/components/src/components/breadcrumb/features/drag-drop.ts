/** Drag over, leave and drop on the steps of the trail. */
import { nothing } from 'lit';
import { canAcceptDrop, handleDrop } from '../breadcrumb-drag-drop.js';
import type { BreadcrumbHost } from '../breadcrumb-host.js';
import type { WarBreadcrumbItem } from '../breadcrumb-types.js';

/** Resolves the dragover handler of a breadcrumb item. */
export function resolveDragOverHandler(host: BreadcrumbHost, index: number): unknown {
  return host.dropTarget
    ? (event: DragEvent) => {
      if (!canAcceptDrop(host, Array.from(event.dataTransfer?.types ?? [])))
        return;
      event.preventDefault();
      host.dropOver = index;
      host.requestUpdate();
    }
    : nothing;
}

/** Resolves the dragleave handler of a breadcrumb item. */
export function resolveDragLeaveHandler(host: BreadcrumbHost): unknown {
  return host.dropTarget
    ? () => {
      host.dropOver = -1;
      host.requestUpdate();
    }
    : nothing;
}

/** Resolves the drop handler of a breadcrumb item. */
export function resolveDropHandler(host: BreadcrumbHost, item: WarBreadcrumbItem, index: number): unknown {
  return host.dropTarget
    ? (event: DragEvent) => handleDrop(host, event, item, index)
    : nothing;
}
