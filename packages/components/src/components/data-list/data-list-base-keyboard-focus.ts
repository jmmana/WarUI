import { DataListBaseItemsSource } from './data-list-base-items-source.js';
import { getDataListHost } from './data-list-host.js';
import { canRedo, canUndo, current, focusFirst, focusLast, isDirty } from './data-list-keyboard-focus.js';
import type { WarDataListItem } from './types.js';

export class DataListBaseKeyboardFocus extends DataListBaseItemsSource {

  focusFirst(): void { focusFirst(getDataListHost(this)); }

  focusLast(): void { focusLast(getDataListHost(this)); }

  get canUndo(): boolean { return canUndo(getDataListHost(this)); }

  get canRedo(): boolean { return canRedo(getDataListHost(this)); }

  get isDirty(): boolean { return isDirty(getDataListHost(this)); }

  private current(): WarDataListItem[] { return current(getDataListHost(this)); }
}
