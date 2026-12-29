/**
 * The other half of `forwarding.ts`: one function per forwarded method, under
 * the method's name. Those that answer at once get the element; the rest get
 * the context.
 */
import { getResetResult } from './reset-guard.js';
import { getChangeSummary } from './change-summary.js';
import { isExplicitlySet } from './unset.js';
import { getChanges, getNonDefaultValues } from './changes.js';
import { applyGridPatch } from './patch.js';
import { applyDerivedRefresh } from './derive.js';
import { loadFailedProviders } from './async-sources.js';
import { applyDiscard, applyPending, applyTransaction } from './batch.js';
import {
  applyAddition,
  applyDescriptorRemoval,
  applyPatch,
  closeUpdate,
  openUpdate,
  setDescriptors as applyDescriptors,
} from './descriptor-updates.js';
import { applyPropertyRemoval, createProperty } from './dynamic-properties.js';
import { applyClear } from './history.js';
import { getHistory } from './history-entries.js';
import { handleImport } from './history-export.js';
import { applyJump } from './history-jump.js';
import { getHistoryLength } from './history-limit.js';
import {
  applyRollback,
  closeTransaction,
  isInTransaction,
  openTransaction,
} from './history-transaction.js';
import { loadAgain } from './lazy-values.js';
import {
  getOriginalValue,
  handleAccept,
  isPathDirty,
  setDirtyMark,
} from './baseline.js';
import { getDefaultValue, hasDefault, isNonDefault } from './defaults.js';
import {
  getDiff,
  getDirtyPaths,
  getNonDefaultPaths,
  updateBaseline,
} from './grid-reports.js';
import { updateFromSource } from './refresh.js';
import { applyCategoryReset } from './category-reset.js';
import { applyGridReset } from './grid-reset.js';
import { applyModifiedFilter } from './modified-filter.js';
import { applyReset } from './reset.js';
import { applyDefaultReset, applyRevertRequest } from './row-reset.js';
import { getResolvedDescriptors } from './resolved.js';
import { applyReplacement, applyUnloadRequest } from './guard.js';
import { applyFocusRemoval, getFocusedProperty } from './description-focus.js';
import { applyPanelFocus, applyPanelToggle } from './panel-frame.js';
import { applySortMode, getSortModeName } from './sort-mode.js';
import { applyViewState } from './view-state.js';
import {
  applySource,
  applySourceResolution,
  getConflicts,
} from './source-update.js';
import type { WarPropertyPath } from './property-grid-types.js';
import type { WarPropertySortModeName } from './sort-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import {
  applySchema,
  applyStep,
  focusProperty,
  getErrors,
  getProperty,
  openToPath,
  setAllExpanded,
  setCategory,
  setProperty as applyProperty,
  setValue as applyValueAt,
  type GridContext,
} from './features/grid.js';

export {
  applyReplacement as replaceData,
  applyUnloadRequest as enableUnloadGuard,
  applySource as updateSource,
  applySourceResolution as resolveConflict,
  getConflicts,
  applyFocusRemoval as clearFocus,
  applyPanelToggle as toggleDescriptionPanel,
  applyPanelFocus as focusDescriptionPanel,
  getFocusedProperty,
  applyPending as apply,
  applyDiscard as discard,
  applyPropertyRemoval as removeProperty,
  applyReset as reset,
  applyGridReset as resetAll,
  applyCategoryReset as resetCategory,
  applyModifiedFilter as setModifiedFilter,
  applyDefaultReset as resetToDefault,
  applyRevertRequest as revertToOriginal,
  applyRollback as rollbackTransaction,
  applyViewState as setState,
  applyTransaction as transaction,
  applyAddition as addDescriptor,
  applyDescriptorRemoval as removeDescriptor,
  applyDescriptors as setDescriptors,
  applyPatch as patchDescriptor,
  closeTransaction as commitTransaction,
  closeUpdate as endUpdate,
  createProperty as addProperty,
  focusProperty,
  getDiff,
  getDirtyPaths,
  getNonDefaultPaths,
  getDefaultValue,
  hasDefault,
  isNonDefault,
  getOriginalValue,
  isPathDirty,
  handleAccept as acceptChanges,
  setDirtyMark as markDirty,
  applyDerivedRefresh as refreshDefaults,
  getChanges,
  getNonDefaultValues,
  isExplicitlySet,
  getResetResult,
  getChangeSummary,
  applyGridPatch as applyPatch,
  getErrors as validate,
  getHistory,
  getHistoryLength,
  getProperty,
  isInTransaction,
  openTransaction as beginTransaction,
  openUpdate as beginUpdate,
  updateBaseline as markClean,
};

/** Takes back the last change. */
const handleUndo = (context: GridContext) => applyStep(context, 'undo');
/** Jumps in the history. */
const handleGoTo = (context: GridContext, index: number) =>
  applyJump(context, index);
/** Changes layout and order. */
const handleSetSortMode = (
  context: GridContext,
  mode: WarPropertySortModeName,
) => applySortMode(context, mode);
/** The layout and order in one name. */
const handleGetSortMode = (host: WarPropertyGrid) => getSortModeName(host);
/** A descriptor per row. */
const handleGetResolvedDescriptors = (host: WarPropertyGrid) =>
  getResolvedDescriptors(host);
/** Applies the step again. */
const handleRedo = (context: GridContext) => applyStep(context, 'redo');
/** Drops the steps. */
const handleClearHistory = ({ host }: GridContext) => applyClear(host);
/** Puts exported steps back. */
const handleImportHistory = ({ host }: GridContext, data: unknown) =>
  handleImport(host, data);

/** Opens one category. */
const handleExpandCategory = (context: GridContext, category: string) =>
  setCategory(context, category, true);
/** Closes one category. */
const handleCollapseCategory = (context: GridContext, category: string) =>
  setCategory(context, category, false);
/** Opens everything. */
const handleExpandAll = (context: GridContext) => setAllExpanded(context, true);
/** Closes everything. */
const handleCollapseAll = (context: GridContext) =>
  setAllExpanded(context, false);
/** Opens the way to a property. */
const handleExpandToPath = async (
  context: GridContext,
  path: string | WarPropertyPath,
) => (await openToPath(context, path)) !== undefined;

/** Writes one value. */
const handleSetValue = (
  context: GridContext,
  path: string | WarPropertyPath,
  value: unknown,
  options?: { readonly record?: boolean },
) => applyValueAt(context, path, value, options?.record);
/** Writes one value on an existing path. */
const handleSetProperty = (
  context: GridContext,
  path: string | WarPropertyPath,
  value: unknown,
  options?: Parameters<WarPropertyGrid['setProperty']>[2],
) =>
  applyProperty(context, path, value, options?.createMissing, options?.record);

/** Takes a new schema. */
const handleSetSchema = ({ host }: GridContext, schema: unknown) =>
  applySchema(host, schema);
/** Reads again what changed outside. */
const handleRefresh = (
  { host }: GridContext,
  path?: string | WarPropertyPath,
) => updateFromSource(host, path);
/** Loads a lazy value again. */
const handleRetryLoad = (
  { host }: GridContext,
  path: string | WarPropertyPath,
) => loadAgain(host, path);

/** Asks the failed providers again. */
const handleRetryDescriptorLoad = ({ host }: GridContext) =>
  loadFailedProviders(host);

export {
  handleUndo as undo,
  handleGoTo as goTo,
  handleSetSortMode as setSortMode,
  handleGetSortMode as getSortMode,
  handleGetResolvedDescriptors as getResolvedDescriptors,
  handleRedo as redo,
  handleClearHistory as clearHistory,
  handleImportHistory as importHistory,
  handleExpandCategory as expandCategory,
  handleCollapseCategory as collapseCategory,
  handleExpandAll as expandAll,
  handleCollapseAll as collapseAll,
  handleExpandToPath as expandToPath,
  handleSetValue as setValue,
  handleSetProperty as setProperty,
  handleSetSchema as setSchema,
  handleRetryDescriptorLoad as retryDescriptorLoad,
  handleRetryLoad as retryLoad,
  handleRefresh as refresh,
};
