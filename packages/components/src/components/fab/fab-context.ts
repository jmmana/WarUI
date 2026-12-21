import type { FabHost } from './fab-host.js';
import type { WarFabContext } from './fab-types.js';

/** Computes shownLabel for WarFab. */
export function getShownLabel(host: FabHost): string {
  return (host.currentContext?.label ?? host.label ?? '').trim();
}

/** Computes currentContext for WarFab. */
export function getCurrentContext(host: FabHost): WarFabContext | undefined {
  const name = host.context;
  return name && host.contexts && Object.hasOwn(host.contexts, name)
    ? host.contexts[name]
    : undefined;
}
