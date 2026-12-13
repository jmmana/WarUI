import type { WarAccordion } from './war-accordion.js';
import type { WarAccordionLoader } from './war-accordion-item.js';

/** Optional feature configuration; importing this module never registers elements. */
export interface WarAccordionVirtualizationOptions {
  itemHeight?: number;
  estimatedItemHeight?: number;
  viewportHeight?: number;
  overscan?: number;
}
export function withVirtualization(
  accordion: WarAccordion,
  options: WarAccordionVirtualizationOptions = {},
): WarAccordion {
  Object.assign(accordion, options);
  accordion.virtualize = true;
  return accordion;
}
export function withKeepAlive(accordion: WarAccordion): WarAccordion {
  accordion.keepAlive = true;
  return accordion;
}
export function withDeferredMount(accordion: WarAccordion): WarAccordion {
  accordion.deferMount = 'idle';
  return accordion;
}
export function withAsyncContent(
  accordion: WarAccordion,
  loader: WarAccordionLoader,
): WarAccordion {
  const apply = () => {
    accordion.getItems().forEach((item) => {
      item.loader = loader;
    });
  };
  apply();
  void accordion.updateComplete.then(apply);
  return accordion;
}
