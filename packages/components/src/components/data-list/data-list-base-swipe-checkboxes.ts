import { DataListBaseStreaming } from './data-list-base-streaming.js';
import { getDataListHost } from './data-list-host.js';
import { checkboxTemplate,facetModel,pruneMissing,queryActive,renderMenu,renderSelectAll,renderSwipe,selectionBarTemplate,selectionUpdated } from './data-list-swipe-checkboxes.js';
import type { Row } from './data-list-types.js';
import { type WarDataListQueryCondition } from './query.js';

export class DataListBaseSwipeCheckboxes extends DataListBaseStreaming {
  private pruneMissing(reason: 'immediate' | 'refresh'): void { pruneMissing(getDataListHost(this), reason); }

  private selectionUpdated(): void { selectionUpdated(getDataListHost(this)); }

  private checkboxTemplate(row: Row) { return checkboxTemplate(getDataListHost(this), row); }

  private renderSelectAll() { return renderSelectAll(getDataListHost(this)); }

  private selectionBarTemplate() { return selectionBarTemplate(getDataListHost(this)); }

  private renderMenu() { return renderMenu(getDataListHost(this)); }

  private renderSwipe(row: Row) { return renderSwipe(getDataListHost(this), row); }

  private queryActive(): boolean { return queryActive(getDataListHost(this)); }

  private facetModel(): WarDataListQueryCondition[] { return facetModel(getDataListHost(this)); }
}
