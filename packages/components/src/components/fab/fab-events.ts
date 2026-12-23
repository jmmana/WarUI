import type { FabHost } from './fab-host.js';

/** Executes emitFab for WarFab. */
export function emitFab(host: FabHost, name: string, detail: object): void {
  host.emit(name, detail);
}

/** Executes record for WarFab. */
export function emitInteraction(host: FabHost, type: string, id: string): void {
  host.emit('interaction', { type, id, timestamp: Date.now() });
}
