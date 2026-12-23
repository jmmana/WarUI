import { DataListBaseEditingValidation } from './data-list-base-editing-validation.js';
import { addItem, closeItems, updateInsertItem } from './data-list-editor-rows.js';
import { getDataListHost } from './data-list-host.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseEditorRows extends DataListBaseEditingValidation {

  addItem(initial?: Partial<Record<string, unknown>>, position?: 'start' | 'end',): WarDataListKey | undefined { return addItem(getDataListHost(this), initial, position); }

  /** Inserts a new item at an index and opens it for editing. */
  insertItem(index: number, initial?: Partial<Record<string, unknown>>,): WarDataListKey | undefined { return updateInsertItem(getDataListHost(this), index, initial); }

  /** Deletes items; asks the confirmation callback first and offers an undo window. */
  deleteItems(keys: WarDataListKey[]): Promise<boolean> { return closeItems(getDataListHost(this), keys); }
}
