import type { TemplateResult as WarAccordionTemplateResult } from 'lit';
import type { WarAccordionItem } from './war-accordion-item.js';

export type WarAccordionItemSubtitlePosition = 'below' | 'inline';
export type WarAccordionItemIconPosition = 'start' | 'end';
export type WarAccordionItemIndicatorPosition = 'start' | 'end' | 'none';
export type WarAccordionTrigger = 'click' | 'dblclick' | 'hover';
export type WarAccordionTriggerZone = 'header' | 'indicator' | 'custom';
export type WarAccordionItemFooterAlign =
  'start' | 'center' | 'end' | 'space-between';

export interface WarAccordionSlotContext {
  expanded: boolean;
  disabled: boolean;
  itemValue: string;
}
export type WarAccordionSlotRenderer = (
  context: WarAccordionSlotContext,
) => unknown;
export type WarAccordionItemMount = 'eager' | 'lazy' | 'unmount';
export type WarAccordionLoadState = 'idle' | 'loading' | 'error' | 'ready';
/** Loads panel text; abort the signal to stop work when the item closes. */
export type WarAccordionLoader = (signal: AbortSignal) => Promise<string>;
export type WarAccordionContentRenderer = (
  item: WarAccordionItem,
) => WarAccordionTemplateResult | Node | string;

