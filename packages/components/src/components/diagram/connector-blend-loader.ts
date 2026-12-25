import type { DiagramHost } from './diagram-host.js';

let loaded: typeof import('./connector-blend.js') | undefined;

/** The blend code, fetched when the first connector asks for it. */
export function getBlendCode(host: DiagramHost): typeof import('./connector-blend.js') | undefined {
  if (!loaded)
    void import('./connector-blend.js').then(
      (module) => {
        loaded = module;
        host.requestUpdate();
      },
      // Offline: the connector keeps its plain colour, and the next render tries again.
      () => undefined,
    );
  return loaded;
}
