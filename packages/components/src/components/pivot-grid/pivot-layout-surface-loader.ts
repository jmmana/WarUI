import { devWarn } from '../../base/dev-warn.js';
import type * as Surface from './pivot-layout-surface.js';

/** The lazily loaded renderers of the field list popups. */
export type PivotLayoutSurface = typeof Surface;

let surface: PivotLayoutSurface | undefined;
let pending: Promise<PivotLayoutSurface | undefined> | undefined;

/** The popup code, when it can be used without waiting. */
export function getLayoutSurface(): PivotLayoutSurface | undefined {
  return surface;
}

/** Registers the statically imported code, for the `full` entry. */
export function setLayoutSurface(provided: PivotLayoutSurface): void {
  surface = provided;
}

/** Downloads the code once. Never rejects; after a failure the next call tries again. */
export function loadLayoutSurface(): Promise<PivotLayoutSurface | undefined> {
  if (surface) return Promise.resolve(surface);
  return (pending ??= import('./pivot-layout-surface.js')
    .then(
      (module) => (surface ??= module),
      (error: unknown) => {
        devWarn('war-pivot-grid', `the popup code failed to load: ${String(error)}`);
        return undefined;
      },
    )
    .finally(() => (pending = undefined)));
}
