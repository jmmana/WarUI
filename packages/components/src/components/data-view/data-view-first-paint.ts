/** The first paint while the saved layout or the breakpoint code is on its way. */
import { loadFeature } from '../../base/features.js';
import type { DataViewHost } from './data-view-host.js';

/**
 * Holds the first paint until the code that decides the layout is here, so it
 * does not jump. A failed load releases it with the current layout. What the
 * user changes meanwhile is kept over the saved value.
 */
export async function handleFirstPaint(host: DataViewHost): Promise<void> {
  host.persistBefore = [host.layout, host.density, host.gridColumns];
  await Promise.all([
    host.persistLayout ? loadFeature(host, 'persistedLayout') : undefined,
    host.breakpoints ? loadFeature(host, 'breakpoints') : undefined,
  ]);
}
