import type { WarAccordion } from './war-accordion.js';

export type WarAccordionFramework = 'html' | 'react' | 'vue' | 'angular';
export type WarAccordionQuickStartExpanded = 'none' | 'first' | 'last';
export interface WarAccordionQuickStartOptions {
  count?: number;
  expanded?: WarAccordionQuickStartExpanded;
  language?: 'ts' | 'js';
}
export interface WarAccordionQuickStart {
  items: { value: string; header: string; content: string }[];
  defaultValue?: string;
  source: string;
}

const titles = ['Shipping', 'Returns', 'Warranty', 'Payments', 'Privacy', 'Support'];

/** Typed quick start: items, defaultValue and the TypeScript or JavaScript source that produces them. */
export function accordionQuickStart(options: WarAccordionQuickStartOptions = {}): WarAccordionQuickStart {
  const count = Math.min(6, Math.max(1, Math.trunc(options.count ?? 3)));
  const items = titles.slice(0, count).map((header) => ({
    value: header.toLowerCase(),
    header,
    content: `${header} details`,
  }));
  const pick = options.expanded ?? 'first';
  const defaultValue = pick === 'none' ? undefined : items[pick === 'first' ? 0 : count - 1]!.value;
  const ts = (options.language ?? 'ts') === 'ts';
  const lines = [
    "import '@warlockcode/warui';",
    ...(ts ? ["import type { WarAccordion } from '@warlockcode/warui';"] : []),
    '',
    `const accordion = document.querySelector${ts ? '<WarAccordion>' : ''}('war-accordion-list')${ts ? '!' : ''};`,
    `accordion.items = ${JSON.stringify(items, null, 2)};`,
    ...(defaultValue ? [`accordion.defaultValue = '${defaultValue}';`] : []),
  ];
  return { items, defaultValue, source: lines.join('\n') };
}

export function applyQuickStart(accordion: WarAccordion, start: WarAccordionQuickStart): void {
  accordion.items = start.items;
  accordion.defaultValue = start.defaultValue;
}
