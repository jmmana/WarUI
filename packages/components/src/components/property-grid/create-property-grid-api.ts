/**
 * The opt-in API of `war-property-grid`: state, persistence, values, navigation
 * and events. Only the pages that import this module download it.
 */
import { createCore } from './api-core.js';
import { setApiMessages } from './api-messages.js';
import { createNavigation } from './api-navigate.js';
import { createState } from './api-state.js';
import { createValues } from './api-values.js';
import type { WarPropertyGridApiOptions } from './api-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export { memoryStateStorage } from './api-storage.js';
export { WarPropertyPathError } from './api-values.js';
export type { SetValueOptions, SetValueResult } from './api-values.js';
export type { FocusPropertyOptions } from './api-navigate.js';
export type { ScrollIntoViewOptions } from './api-scroll.js';
export type * from './api-event-types.js';
export type * from './api-types.js';

export function createPropertyGridApi(
  grid: WarPropertyGrid,
  options: WarPropertyGridApiOptions = {},
) {
  setApiMessages();
  const core = createCore(grid, options);
  const { on, off, once } = core.emitter;
  return {
    on,
    off,
    once,
    ...createState(core),
    ...createValues(core),
    ...createNavigation(core),
    /** Saves what waits, stops listening and drops every listener. */
    destroy: () => core.destroy(),
  };
}

export type WarPropertyGridApi = ReturnType<typeof createPropertyGridApi>;
