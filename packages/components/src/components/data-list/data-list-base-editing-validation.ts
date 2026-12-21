import { DataListBaseDragReorder } from './data-list-base-drag-reorder.js';
import { applyBeginEdit, closeEdit, applyCommitEdit, draftItem, isEditing, validateItem } from './data-list-editing-validation.js';
import { getDataListHost } from './data-list-host.js';
import { type WarDataListValidationErrors } from './editing.js';
import type { WarDataListItem,WarDataListKey } from './types.js';

export class DataListBaseEditingValidation extends DataListBaseDragReorder {

  isEditing(key?: WarDataListKey): boolean { return isEditing(getDataListHost(this), key); }

  get draftItem(): WarDataListItem { return draftItem(getDataListHost(this)); }

  beginEdit(key: WarDataListKey, field?: string): boolean { return applyBeginEdit(getDataListHost(this), key, field); }

  /** Commits the active edit when valid; resolves false when validation fails. */
  commitEdit(): Promise<boolean> { return applyCommitEdit(getDataListHost(this)); }

  cancelEdit(): void { closeEdit(getDataListHost(this)); }

  validateItem(item?: WarDataListItem): WarDataListValidationErrors { return validateItem(getDataListHost(this), item); }
}
