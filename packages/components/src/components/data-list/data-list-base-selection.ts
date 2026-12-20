import { DataListBaseScrollGroupingPersist } from './data-list-base-scroll-grouping-persist.js';
import { getDataListHost } from './data-list-host.js';
import { transferItems } from './editing.js';
import type { WarDataListKey } from './types.js';

export class DataListBaseSelection extends DataListBaseScrollGroupingPersist {
  private moveToPair(keys: WarDataListKey[]): number {
    const host = getDataListHost(this);
    const pair = host.transferPair;
    if (!pair || !keys.length) return 0;
    const result = transferItems(
      host.current(),
      getDataListHost(pair).current(),
      keys as (string | number)[],
      (item, i) => host.itemKeyOf(item, i),
      { transform: host.transformOnTransfer, maxItems: pair.maxItems },
    );
    if (!result.moved.length) return 0;
    host.applyList(result.source, 'Transfer out', {
      type: 'transfer-out',
      keys,
    });
    getDataListHost(pair).applyList(result.target, 'Transfer in', { type: 'transfer-in', keys });
    host.selectedKeys = [];
    host.event('transferChange', {
      keys,
      direction: 'out',
      count: result.moved.length,
    });
    getDataListHost(pair).event('transferChange', {
      keys,
      direction: 'in',
      count: result.moved.length,
    });
    return result.moved.length;
  }
}
