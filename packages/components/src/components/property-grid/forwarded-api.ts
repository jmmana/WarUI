/**
 * The forwarded methods again, as an interface merged into a class of the
 * chain, so the element counts as implementing the `abstract` ones and
 * subclasses can call `super`. The interface must list them itself.
 */
import type {
  WarPropertyCategoryReset,
  WarPropertyChangesOptions,
  WarPropertyModifiedFilter,
  WarPropertyResetAll,
  WarPropertyResetOne,
  WarPropertyResetResult,
  WarPropertySummaryEntry,
} from './reset-types.js';
import type {
  WarPropertyHistoryEntry,
  WarPropertyPath,
  WarPropertyResolvedDescriptor,
  WarPropertyError,
  WarPropertySetOptions,
} from './property-grid-types.js';
import type { WarPropertyDescriptor } from './property-descriptor-types.js';
import type {
  WarPropertySortModeName,
} from './sort-types.js';
import type {
  WarPropertyGridState,
  WarPropertySetStateOptions,
} from './view-state-types.js';
import { PropertyGridDescriptionApi } from './description-api.js';
import type { WarPropertyFocused } from './description-types.js';
import type { WarPropertyReplaceOptions } from './guard-types.js';
import type {
  WarPropertySourceConflict,
  WarPropertyUpdateOptions,
} from './source-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- see above
export abstract class PropertyGridForwardedApi extends PropertyGridDescriptionApi {}

// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- see above
export interface PropertyGridForwardedApi {
  expandCategory(category: string): Promise<void>;
  collapseCategory(category: string): Promise<void>;
  setDescriptors(descriptors: WarPropertyGrid['descriptors']): Promise<void>;
  patchDescriptor(key: string, partial: object): Promise<void>;
  addDescriptor(key: string, value: WarPropertyDescriptor): Promise<void>;
  removeDescriptor(key: string): Promise<void>;
  beginUpdate(): Promise<void>;
  endUpdate(): Promise<void>;
  getResolvedDescriptors(): WarPropertyResolvedDescriptor[];
  getDirtyPaths(options?: {
    readonly includeAncestors?: boolean;
  }): (string | symbol)[][];
  getDirtyPaths(options: {
    readonly format: 'dot';
    readonly includeAncestors?: boolean;
  }): string[];
  getDirtyPaths(options: {
    readonly perObject: true;
    readonly format?: 'dot';
  }): (string | symbol)[][][] | string[][];
  getNonDefaultPaths(): (string | symbol)[][];
  getNonDefaultPaths(options: { readonly format: 'dot' }): string[];
  getDefaultValue(path: string | WarPropertyPath): unknown;
  hasDefault(path: string | WarPropertyPath): boolean;
  isNonDefault(
    path: string | WarPropertyPath,
    options?: { readonly mode?: 'any' | 'all' },
  ): boolean;
  getOriginalValue(path: string | WarPropertyPath): unknown;
  isPathDirty(path: string | WarPropertyPath): boolean;
  acceptChanges(paths?: readonly (string | WarPropertyPath)[]): void;
  markDirty(path: string | WarPropertyPath): void;
  refreshDefaults(): void;
  getResetResult(): WarPropertyResetResult | undefined;
  getChangeSummary(): readonly WarPropertySummaryEntry[] | undefined;
  isExplicitlySet(path: string | WarPropertyPath): boolean;
  getChanges(options?: WarPropertyChangesOptions): unknown;
  getNonDefaultValues(): Record<string, unknown>;
  applyPatch(patch: unknown): Promise<boolean>;
  getDiff(format?: 'paths' | 'jsonPatch' | 'mergePatch'): unknown;
  markClean(): void;
  refresh(path?: string | WarPropertyPath): void;
  retryLoad(path: string | WarPropertyPath): void;
  setSchema(schema: unknown): Promise<boolean>;
  retryDescriptorLoad(): void;
  apply(): Promise<boolean>;
  discard(): void;
  getProperty(path: string | WarPropertyPath): unknown;
  setProperty(
    path: string | WarPropertyPath,
    value: unknown,
    options?: WarPropertySetOptions,
  ): Promise<boolean>;
  setValue(
    path: string | WarPropertyPath,
    value: unknown,
    options?: { readonly record?: boolean },
  ): Promise<boolean>;
  reset(path?: string | WarPropertyPath): Promise<boolean>;
  resetAll(options?: WarPropertyResetAll): Promise<boolean>;
  setModifiedFilter(mode: WarPropertyModifiedFilter): Promise<void>;
  resetCategory(
    category: string,
    options?: WarPropertyCategoryReset,
  ): Promise<boolean>;
  resetToDefault(
    path: string | WarPropertyPath,
    options?: WarPropertyResetOne,
  ): Promise<boolean>;
  revertToOriginal(path: string | WarPropertyPath): Promise<boolean>;
  validate(): Promise<WarPropertyError[]>;
  focusProperty(path: string | WarPropertyPath): Promise<boolean>;
  expandToPath(path: string | WarPropertyPath): Promise<boolean>;
  expandAll(): Promise<void>;
  collapseAll(): Promise<void>;
  undo(): Promise<boolean>;
  redo(): Promise<boolean>;
  getHistoryLength(): number;
  getHistory(): readonly WarPropertyHistoryEntry[];
  goTo(index: number): Promise<boolean>;
  clearHistory(): Promise<void>;
  importHistory(data: unknown): Promise<boolean>;
  transaction(run: () => unknown): Promise<boolean>;
  transaction(label: string, run: () => unknown): Promise<boolean>;
  beginTransaction(label?: string): Promise<boolean>;
  commitTransaction(): Promise<boolean>;
  rollbackTransaction(): Promise<boolean>;
  isInTransaction(): boolean;
  getSortMode(): WarPropertySortModeName;
  setSortMode(mode: WarPropertySortModeName): Promise<boolean>;
  addProperty(
    key: string,
    value: unknown,
    descriptor?: WarPropertyDescriptor,
  ): Promise<boolean>;
  removeProperty(key: string): Promise<boolean>;
  setState(
    state: WarPropertyGridState,
    options?: WarPropertySetStateOptions,
  ): Promise<boolean>;
  updateSource(
    data: object,
    options?: WarPropertyUpdateOptions,
  ): Promise<boolean>;
  getConflicts(): readonly WarPropertySourceConflict[];
  resolveConflict(
    path: string | WarPropertyPath,
    side: 'local' | 'remote',
  ): Promise<boolean>;
  replaceData(
    data: object,
    options?: WarPropertyReplaceOptions,
  ): Promise<boolean>;
  enableUnloadGuard(isOn?: boolean): Promise<boolean>;
  getFocusedProperty(): WarPropertyFocused | undefined;
  clearFocus(): Promise<boolean>;
  toggleDescriptionPanel(): Promise<boolean>;
  focusDescriptionPanel(): Promise<boolean>;
}
