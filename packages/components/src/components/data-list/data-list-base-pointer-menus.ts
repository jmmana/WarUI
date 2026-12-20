import { DataListBasePointer } from './data-list-base-pointer.js';
import { getDataListHost } from './data-list-host.js';
import { closeContextMenu,closeSwipe,moveFocusSkipping,onContextMenu,onPointerEnd,selectionKeys } from './data-list-pointer-menus.js';
import type { Row } from './data-list-types.js';

export class DataListBasePointerMenus extends DataListBasePointer {
  private onPointerEnd(row: Row): void { onPointerEnd(getDataListHost(this), row); }

  closeSwipe(): void { closeSwipe(getDataListHost(this)); }

  private onContextMenu(event: MouseEvent, row: Row): void { onContextMenu(getDataListHost(this), event, row); }

  closeContextMenu(): void { closeContextMenu(getDataListHost(this)); }

  private moveFocusSkipping(row: Row, delta: number): number { return moveFocusSkipping(getDataListHost(this), row, delta); }

  private selectionKeys(event: KeyboardEvent, row: Row): boolean { return selectionKeys(getDataListHost(this), event, row); }
}
