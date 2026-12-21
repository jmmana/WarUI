import { DataListBasePointer } from './data-list-base-pointer.js';
import { getDataListHost } from './data-list-host.js';
import { closeContextMenu, closeSwipe } from './data-list-pointer-menus.js';

export class DataListBasePointerMenus extends DataListBasePointer {

  closeSwipe(): void { closeSwipe(getDataListHost(this)); }

  closeContextMenu(): void { closeContextMenu(getDataListHost(this)); }
}
