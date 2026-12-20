import { DataListBaseSwipeCheckboxes } from './data-list-base-swipe-checkboxes.js';
import { getDataListHost } from './data-list-host.js';
import { content,context,label,picture,slotContent,slotValue,templateFor } from './data-list-templates-slots.js';
import type { Row } from './data-list-types.js';
import type { WarDataListItemSlots,WarDataListTemplateContext,WarDataListTemplateResult } from './types.js';

export class DataListBaseTemplatesSlots extends DataListBaseSwipeCheckboxes {
  private context(row: Row): WarDataListTemplateContext { return context(getDataListHost(this), row); }

  private content(row: Row): WarDataListTemplateResult | string { return content(getDataListHost(this), row); }

  private templateFor(row: Row, ctx: WarDataListTemplateContext,): WarDataListTemplateResult | string { return templateFor(getDataListHost(this), row, ctx); }

  private slotValue(row: Row, name: keyof WarDataListItemSlots): unknown { return slotValue(getDataListHost(this), row, name); }

  private picture(value: unknown, row: Row, cls: string) { return picture(getDataListHost(this), value, row, cls); }

  private slotContent(row: Row, card: boolean): WarDataListTemplateResult { return slotContent(getDataListHost(this), row, card); }

  private label(row: Row): string { return label(getDataListHost(this), row); }
}
