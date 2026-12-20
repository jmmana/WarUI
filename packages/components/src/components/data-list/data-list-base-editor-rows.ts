import { DataListBaseEditingValidation } from './data-list-base-editing-validation.js';
import { addItem,deleteItems,editorView,insertItem,undoToastView } from './data-list-editor-rows.js';
import { getDataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import type { WarDataListKey,WarDataListTemplateResult } from './types.js';

export class DataListBaseEditorRows extends DataListBaseEditingValidation {
  private editorView(row: Row): WarDataListTemplateResult | string { return editorView(getDataListHost(this), row); }

  addItem(initial?: Partial<Record<string, unknown>>, position?: 'start' | 'end',): WarDataListKey | undefined { return addItem(getDataListHost(this), initial, position); }

  /** Inserts a new item at an index and opens it for editing. */
  insertItem(index: number, initial?: Partial<Record<string, unknown>>,): WarDataListKey | undefined { return insertItem(getDataListHost(this), index, initial); }

  /** Deletes items; asks the confirmation callback first and offers an undo window. */
  deleteItems(keys: WarDataListKey[]): Promise<boolean> { return deleteItems(getDataListHost(this), keys); }

  private undoToastView() { return undoToastView(getDataListHost(this)); }
}
