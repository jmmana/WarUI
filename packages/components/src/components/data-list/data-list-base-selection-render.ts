import { DataListBaseSelectionCommit } from './data-list-base-selection-commit.js';
import { getDataListHost } from './data-list-host.js';
import { disabled,getHiddenSelectedCount,getSelectedItems,getSelectedKeys,getSelectionAnchor,getSelectionDescriptor,isSelected,renderAfterRow,selectableKeys,selectableRow,selectedCount,treeKeys } from './data-list-selection-render.js';
import type { Row } from './data-list-types.js';
import type { WarDataListItem,WarDataListKey,WarDataListSelectionDescriptor } from './types.js';

export class DataListBaseSelectionRender extends DataListBaseSelectionCommit {
  private renderAfterRow(row: Row) { return renderAfterRow(getDataListHost(this), row); }

  private treeKeys(event: KeyboardEvent, row: Row): boolean { return treeKeys(getDataListHost(this), event, row); }

  private disabled(row: Row): boolean { return disabled(getDataListHost(this), row); }

  private selectableRow(row: Row): boolean { return selectableRow(getDataListHost(this), row); }

  private selectableKeys(scope: 'page' | 'loaded' | 'dataset' = 'loaded',): WarDataListKey[] { return selectableKeys(getDataListHost(this), scope); }

  isSelected(key: WarDataListKey): boolean { return isSelected(getDataListHost(this), key); }

  getSelectedKeys(): WarDataListKey[] { return getSelectedKeys(getDataListHost(this)); }

  getSelectedItems(): WarDataListItem[] { return getSelectedItems(getDataListHost(this)); }

  get selectedCount(): number { return selectedCount(getDataListHost(this)); }

  getSelectionAnchor(): WarDataListKey | undefined { return getSelectionAnchor(getDataListHost(this)); }

  getHiddenSelectedCount(): number { return getHiddenSelectedCount(getDataListHost(this)); }

  getSelectionDescriptor(): WarDataListSelectionDescriptor { return getSelectionDescriptor(getDataListHost(this)); }
}
