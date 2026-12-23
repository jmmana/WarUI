import { DataListBasePointerMenus } from './data-list-base-pointer-menus.js';
import { getDataListHost } from './data-list-host.js';
import { exitTouchSelection } from './data-list-pointer-selection.js';

export class DataListBasePointerSelection extends DataListBasePointerMenus {

  exitTouchSelection(): void { exitTouchSelection(getDataListHost(this)); }
}
