import type { WarAccordionDefaults } from './accordion-list-types.js';

export const accordionDefaults: Partial<WarAccordionDefaults> = {};
export function setWarAccordionDefaults(
  defaults: Partial<WarAccordionDefaults>,
): void {
  Object.assign(accordionDefaults, defaults);
}
export function resetWarAccordionDefaults(): void {
  for (const key of Object.keys(accordionDefaults))
    delete accordionDefaults[key as keyof WarAccordionDefaults];
}
