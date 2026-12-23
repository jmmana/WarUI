import { DataListBaseSelectionCommit } from './data-list-base-selection-commit.js';
import { getDataListHost } from './data-list-host.js';
import { disabled, getHiddenSelectedCount, getSelectedItems, getSelectedKeys, getSelectionAnchor, getSelectionDescriptor, isSelected, selectedCount } from './data-list-selection-render.js';
import type { Row } from './data-list-types.js';
import type { WarDataListItem,WarDataListKey,WarDataListSelectionDescriptor } from './types.js';

export class DataListBaseSelectionRender extends DataListBaseSelectionCommit {

  private disabled(row: Row): boolean { return disabled(getDataListHost(this), row); }

  isSelected(key: WarDataListKey): boolean { return isSelected(getDataListHost(this), key); }

  getSelectedKeys(): WarDataListKey[] { return getSelectedKeys(getDataListHost(this)); }

  getSelectedItems(): WarDataListItem[] { return getSelectedItems(getDataListHost(this)); }

  get selectedCount(): number { return selectedCount(getDataListHost(this)); }

  getSelectionAnchor(): WarDataListKey | undefined { return getSelectionAnchor(getDataListHost(this)); }

  getHiddenSelectedCount(): number { return getHiddenSelectedCount(getDataListHost(this)); }

  getSelectionDescriptor(): WarDataListSelectionDescriptor { return getSelectionDescriptor(getDataListHost(this)); }
}
