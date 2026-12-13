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

export interface WarAccordionConfig {
  multiple: boolean;
  collapsible: boolean;
  disabled: boolean;
  headingLevel: number;
  iconPosition: 'start' | 'end';
  animated: boolean;
}
export const WAR_ACCORDION_CONFIG_DEFAULTS: Readonly<WarAccordionConfig> = {
  multiple: false,
  collapsible: true,
  disabled: false,
  headingLevel: 3,
  iconPosition: 'start',
  animated: true,
};

/** Props that differ from the documented defaults. */
export function accordionConfigDiff(config: Partial<WarAccordionConfig>): Partial<WarAccordionConfig> {
  return Object.fromEntries(
    Object.entries(config).filter(([key, value]) => value !== WAR_ACCORDION_CONFIG_DEFAULTS[key as keyof WarAccordionConfig]),
  );
}

/** Applies config to a live accordion; every change keeps state consistent (single mode keeps one value). */
export function applyAccordionConfig(accordion: WarAccordion, config: Partial<WarAccordionConfig>): void {
  const c = { ...WAR_ACCORDION_CONFIG_DEFAULTS, ...config };
  accordion.expandMode = c.multiple ? 'multiple' : 'single';
  accordion.collapsible = c.collapsible;
  accordion.headingLevel = Math.min(6, Math.max(2, c.headingLevel));
  accordion.duration = c.animated ? 200 : 0;
  accordion.disabledItems = c.disabled ? accordion.getItems().map((i) => i.value) : [];
  for (const item of accordion.getItems()) item.iconPosition = c.iconPosition;
}
