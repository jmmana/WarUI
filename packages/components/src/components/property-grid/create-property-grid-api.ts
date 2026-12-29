/**
 * The opt-in API of `war-property-grid`: state, persistence, values, navigation
 * and events. Only the pages that import this module download it.
 */
import { createChanges } from './api-change.js';
import { createCore } from './api-core.js';
import { createEditing } from './api-edit.js';
import { createLanguage } from './api-language.js';
import { createExpansion } from './api-expand.js';
import { createRefresh } from './api-refresh.js';
import { createSelection } from './api-select.js';
import { createValidation } from './api-validate.js';
import { setApiMessages } from './api-messages.js';
import { createNavigation } from './api-navigate.js';
import { createState } from './api-state.js';
import { createValues } from './api-values.js';
import type { WarPropertyGridApiOptions } from './api-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

export { applyLocaleMessages, closeLocaleMessages } from './locale-bundles.js';
export type * from './language-types.js';
export type * from './validation-rule-types.js';
export type * from './validation-options.js';
export type { WarExternalError, WarSetErrorsOptions } from './validation-external.js';
export type { WarErrorFilter } from './api-validation-queries.js';
export { memoryStateStorage } from './api-storage.js';
export { WarPropertyPathError } from './api-write.js';
export type { RefreshOptions } from './api-refresh.js';
export type { ValidationResult } from './api-validate.js';
export type { SetValueOptions, SetValueResult } from './api-write.js';
export type { FocusPropertyOptions } from './api-navigate.js';
export type { ScrollIntoViewOptions } from './api-scroll.js';
export type * from './api-event-types.js';
export type * from './api-types.js';

/** The API of one grid; `destroy()` takes it away. */
export function createPropertyGridApi(
  grid: WarPropertyGrid,
  options: WarPropertyGridApiOptions = {},
) {
  setApiMessages();
  const core = createCore(grid, options);
  const { on, off, once } = core.emitter;
  createChanges(core);
  createExpansion(core);
  const navigation = createNavigation(core);
  // Before the editing: a row is selected before its editor opens.
  const selection = createSelection(core);
  const editing = createEditing(core, navigation);
  const state = createState(core);
  return {
    on,
    off,
    once,
    ...state,
    /** An open editor is cancelled first. */
    async resetState(parts?: Parameters<typeof state.resetState>[0]) {
      editing.endEdit(false, 'cancel');
      await state.resetState(parts);
    },
    refresh: createRefresh(core),
    ...selection,
    ...editing,
    ...createValidation(core, navigation),
    ...createValues(core),
    ...createLanguage(core),
    ...navigation,
    /** Saves what waits, stops listening and drops every listener. */
    destroy: () => core.destroy(),
  };
}

export type WarPropertyGridApi = ReturnType<typeof createPropertyGridApi>;
