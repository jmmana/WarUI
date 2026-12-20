import { DataListBaseFiltersChips } from './data-list-base-filters-chips.js';
import { headerId,jumpToLetter,onHeaderKey,renderGroupHeader,renderTreeAffordances,restoreGrouping } from './data-list-group-headers.js';
import { getDataListHost } from './data-list-host.js';
import type { Row } from './data-list-types.js';
import type { WarDataListGroup } from './grouping.js';

export class DataListBaseGroupHeaders extends DataListBaseFiltersChips {
  private restoreGrouping(): void { restoreGrouping(getDataListHost(this)); }

  /** Scrolls to the first group whose label starts with the letter. */
  jumpToLetter(letter: string): boolean { return jumpToLetter(getDataListHost(this), letter); }

  private headerId(group: WarDataListGroup): string { return headerId(getDataListHost(this), group); }

  private renderGroupHeader(group: WarDataListGroup, collapsed: boolean) { return renderGroupHeader(getDataListHost(this), group, collapsed); }

  private onHeaderKey(event: KeyboardEvent): void { onHeaderKey(getDataListHost(this), event); }

  private renderTreeAffordances(row: Row) { return renderTreeAffordances(getDataListHost(this), row); }
}
