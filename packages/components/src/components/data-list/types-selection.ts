import type { WarDataListChangeSet, WarDataListConflict } from './editing.js';
import type { WarDataListSyncChange } from './war-data-list.js';
import type { WarDataListKey, WarDataListItem } from './types-source.js';

export type WarDataListSelectionMode = 'none' | 'single' | 'multiple';

export type WarDataListSelectionBehavior = 'replace' | 'toggle';

export type WarDataListSelectionSource = 'user' | 'api' | 'data' | 'prop';

export type WarDataListSelectAllScope = 'page' | 'loaded' | 'dataset';

export type WarDataListPruneMissing = 'never' | 'onRefresh' | 'immediate';

export type WarDataListActivationMode =
  'none' | 'single-click' | 'double-click';

export type WarDataListContextMenuSelects = 'auto' | 'always' | 'never';

export interface WarDataListSelectionChange {
  keys: WarDataListKey[];
  added: WarDataListKey[];
  removed: WarDataListKey[];
  reason: string;
  source: WarDataListSelectionSource;
}

export interface WarDataListSelectionDescriptor {
  all: boolean;
  keys: WarDataListKey[];
  exceptions: WarDataListKey[];
  filter: unknown;
  count: number;
}

export interface WarDataListSelectionProposal {
  current: WarDataListKey[];
  proposed: WarDataListKey[];
  reason: string;
}

export type WarDataListBeforeSelectionChange = (
  proposal: WarDataListSelectionProposal,
) => boolean | WarDataListKey[];


export type WarDataListBatchSyncHandlerType = (
  changes: WarDataListChangeSet<WarDataListItem>,
) => unknown;

export type WarDataListConflictResolverType = (
  conflict: WarDataListConflict<WarDataListItem>,
) => WarDataListItem;

export type WarDataListErrorType =
  Error | string | Record<string, unknown> | null;

export type WarDataListExternalDropParserType = (data: {
  types: readonly string[];
  getData(type: string): string;
}) => WarDataListItem[] | null | undefined;

export type WarDataListItemHrefType = (
  item: WarDataListItem,
  index: number,
) => string | undefined;

export type WarDataListItemStateType = (
  item: WarDataListItem,
  index: number,
) => string | undefined;

export type WarDataListSyncHandlerType = (
  change: WarDataListSyncChange,
) => unknown;

export type WarDataListTemplateSelectorType = (
  item: WarDataListItem,
  index: number,
) => string | undefined;

export type WarDataListTransformOnTransferType = (
  item: WarDataListItem,
) => WarDataListItem;
