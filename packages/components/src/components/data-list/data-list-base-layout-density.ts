import { DataListBaseKeyboardFocus } from './data-list-base-keyboard-focus.js';
import { getDataListHost } from './data-list-host.js';
import { currentDensity,currentLayout,getLayout,keyboard,setDensity,setLayout,updated } from './data-list-layout-density.js';
import type { Row } from './data-list-types.js';
import type { WarDataListDensity,WarDataListLayoutName,WarDataListLayoutReason } from './types.js';

export class DataListBaseLayoutDensity extends DataListBaseKeyboardFocus {
  protected override updated(): void { updated(getDataListHost(this)); }

  private keyboard(event: KeyboardEvent, row: Row): void { keyboard(getDataListHost(this), event, row); }

  /** The layout in effect after controlled, user and responsive sources. */
  currentLayout(): WarDataListLayoutName { return currentLayout(getDataListHost(this)); }

  getLayout(): WarDataListLayoutName { return getLayout(getDataListHost(this)); }

  setLayout(layout: WarDataListLayoutName, reason: WarDataListLayoutReason = 'api',): void { setLayout(getDataListHost(this), layout, reason); }

  currentDensity(): WarDataListDensity { return currentDensity(getDataListHost(this)); }

  setDensity(density: WarDataListDensity): void { setDensity(getDataListHost(this), density); }
}
