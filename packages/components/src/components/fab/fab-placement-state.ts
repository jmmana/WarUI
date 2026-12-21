import { resolveDirection } from './fab-dial.js';
import type { PhysicalDirection } from './fab-dial.js';
import type { FabHost } from './fab-host.js';

/** Computes shown for WarFab. */
export function isShown(host: FabHost): boolean {
  return host.placement?.shown ?? true;
}

/** Computes collapsed for WarFab. */
export function isCollapsed(host: FabHost): boolean {
  return host.placement?.collapsed ?? false;
}

/** Executes refreshPlacement for WarFab. */
export function updatePlacement(host: FabHost): void {
  host.placement?.refresh();
}

/** Executes resetPosition for WarFab. */
export function applyPositionReset(host: FabHost): void {
  host.placement?.reset();
}

/** Executes emitPlacement for WarFab. */
export function emitPlacement(host: FabHost, name: string, detail: object): void {
  host.emit(name, detail);
}

/** Computes baseElement for WarFab. */
export function getBaseElement(host: FabHost): HTMLElement | null {
  return host.renderRoot.querySelector<HTMLElement>('[part=base]');
}

/** Computes physicalDirection for WarFab. */
export function getPhysicalDirection(host: FabHost): PhysicalDirection {
  return resolveDirection(
    host.dialDirection,
    host.direction === 'rtl',
    host.autoDirection,
  );
}

/** Executes freeSpaceDirection for WarFab. */
export function getFreeSpaceDirection(host: FabHost): 'up' | 'down' {
  const rect = host.getBoundingClientRect();
  const height = host.ownerDocument.defaultView?.innerHeight ?? 0;
  return rect.top >= height - rect.bottom ? 'up' : 'down';
}
