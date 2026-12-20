import { DataListBasePointerMenus } from './data-list-base-pointer-menus.js';
import { getDataListHost } from './data-list-host.js';
import { exitTouchSelection,onItemClick,onItemDoubleClick,onPointerDown,onPointerMove,userSelect } from './data-list-pointer-selection.js';
import type { Row } from './data-list-types.js';

export class DataListBasePointerSelection extends DataListBasePointerMenus {
  private userSelect(row: Row, event: MouseEvent | KeyboardEvent, forceToggle = false,): void { userSelect(getDataListHost(this), row, event, forceToggle); }

  exitTouchSelection(): void { exitTouchSelection(getDataListHost(this)); }

  private onItemClick(event: MouseEvent, row: Row): void { onItemClick(getDataListHost(this), event, row); }

  private onItemDoubleClick(event: MouseEvent, row: Row): void { onItemDoubleClick(getDataListHost(this), event, row); }

  private onPointerDown(event: PointerEvent, row: Row): void { onPointerDown(getDataListHost(this), event, row); }

  private onPointerMove(event: PointerEvent): void { onPointerMove(getDataListHost(this), event); }
}
