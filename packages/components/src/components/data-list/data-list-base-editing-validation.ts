import { DataListBaseDragReorder } from './data-list-base-drag-reorder.js';
import { beginEdit,cancelEdit,commitEdit,draftItem,finishEdit,historyEnabled,isEditing,liveValidate,setDraftField,validateItem } from './data-list-editing-validation.js';
import { getDataListHost } from './data-list-host.js';
import { type WarDataListValidationErrors } from './editing.js';
import type { WarDataListItem,WarDataListKey } from './types.js';

export class DataListBaseEditingValidation extends DataListBaseDragReorder {
  private get historyEnabled(): boolean { return historyEnabled(getDataListHost(this)); }

  isEditing(key?: WarDataListKey): boolean { return isEditing(getDataListHost(this), key); }

  get draftItem(): WarDataListItem { return draftItem(getDataListHost(this)); }

  beginEdit(key: WarDataListKey, field?: string): boolean { return beginEdit(getDataListHost(this), key, field); }

  /** Commits the active edit when valid; resolves false when validation fails. */
  commitEdit(): Promise<boolean> { return commitEdit(getDataListHost(this)); }

  private finishEdit(): boolean { return finishEdit(getDataListHost(this)); }

  cancelEdit(): void { cancelEdit(getDataListHost(this)); }

  validateItem(item?: WarDataListItem): WarDataListValidationErrors { return validateItem(getDataListHost(this), item); }

  private setDraftField(field: string, value: unknown): void { setDraftField(getDataListHost(this), field, value); }

  private liveValidate(field: string): void { liveValidate(getDataListHost(this), field); }
}
