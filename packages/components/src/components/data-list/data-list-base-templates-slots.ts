import { DataListBaseSwipeCheckboxes } from './data-list-base-swipe-checkboxes.js';
import { getDataListHost } from './data-list-host.js';
import { context, label } from './data-list-templates-slots.js';
import type { Row } from './data-list-types.js';
import type { WarDataListTemplateContext } from './types.js';

export class DataListBaseTemplatesSlots extends DataListBaseSwipeCheckboxes {
  private context(row: Row): WarDataListTemplateContext { return context(getDataListHost(this), row); }

  private label(row: Row): string { return label(getDataListHost(this), row); }
}
