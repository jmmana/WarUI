import { DataListBaseRangeSnapshot } from './data-list-base-range-snapshot.js';
import { getDataListHost } from './data-list-host.js';
import { baseItems,reconcile,setMode,switchMode,viewItems } from './data-list-reconcile-mode.js';
import type { WarDataListItem } from './types.js';

export class DataListBaseReconcileMode extends DataListBaseRangeSnapshot {
  private reconcile(): void { reconcile(getDataListHost(this)); }

  /** Client mode filters then sorts the loaded items locally; server mode never does. */
  private viewItems(): WarDataListItem[] { return viewItems(getDataListHost(this)); }

  private baseItems(): WarDataListItem[] { return baseItems(getDataListHost(this)); }

  private setMode(mode: 'client' | 'server', reason: string): void { setMode(getDataListHost(this), mode, reason); }

  private switchMode(): void { switchMode(getDataListHost(this)); }
}
