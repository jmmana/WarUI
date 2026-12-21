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
export function getAccordionQuickStart(options: WarAccordionQuickStartOptions = {}): WarAccordionQuickStart {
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


/** Runs apply quick start. */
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
export function getAccordionConfigDiff(config: Partial<WarAccordionConfig>): Partial<WarAccordionConfig> {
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


export interface WarAccordionSourceOptions {
  onlyChanged?: boolean;
  items?: readonly string[];
}

interface Prop { attr: string; prop: string; value: string | boolean }


/** Runs get source props. */
function getSourceProps(config: Partial<WarAccordionConfig>, onlyChanged: boolean): Prop[] {
  const c = { ...WAR_ACCORDION_CONFIG_DEFAULTS, ...config };
  const all: Prop[] = [
    { attr: 'expand-mode', prop: 'expandMode', value: c.multiple ? 'multiple' : 'single' },
    { attr: 'collapsible', prop: 'collapsible', value: c.collapsible },
    { attr: 'heading-level', prop: 'headingLevel', value: String(c.headingLevel) },
    { attr: 'duration', prop: 'duration', value: c.animated ? '200' : '0' },
  ];
  const base = WAR_ACCORDION_CONFIG_DEFAULTS;
  const unchanged = (p: Prop): boolean =>
    (p.prop === 'expandMode' && (p.value === 'multiple') === base.multiple) ||
    (p.prop === 'collapsible' && p.value === base.collapsible) ||
    (p.prop === 'headingLevel' && p.value === String(base.headingLevel)) ||
    (p.prop === 'duration' && (p.value === '200') === base.animated);
  return onlyChanged ? all.filter((p) => !unchanged(p)) : all;
}


/** Source for one framework, regenerated from the live config. */
export function getGenerateAccordionSource(
  framework: WarAccordionFramework,
  config: Partial<WarAccordionConfig> = {},
  { onlyChanged = false, items = ['Shipping', 'Returns', 'Warranty'] }: WarAccordionSourceOptions = {},
): string {
  const props = getSourceProps(config, onlyChanged);
  const children = (indent: string, tag: string, open: string, close: string) =>
    items.map((h) => `${indent}<${tag} value="${h.toLowerCase()}" header="${h}">${open}${h} details${close}</${tag}>`).join('\n');
  switch (framework) {
    case 'react': {
      const attrs = props.map((p) => (p.value === true ? p.prop : p.value === false ? `${p.prop}={false}` : `${p.prop}="${p.value}"`));
      return `import { WarAccordionList, WarAccordionItem } from '@warlockcode/warui-react';\n\n<WarAccordionList${attrs.map((a) => ` ${a}`).join('')}>\n${children('  ', 'WarAccordionItem', '', '').replace(/<(\/?)war-accordion-item/g, '<$1WarAccordionItem')}\n</WarAccordionList>`;
    }
    case 'vue': {
      const attrs = props.map((p) => (p.value === true ? p.attr : p.value === false ? `:${p.attr}="false"` : `${p.attr}="${p.value}"`));
      return `<WarAccordionList${attrs.map((a) => ` ${a}`).join('')}>\n${children('  ', 'WarAccordionItem', '', '')}\n</WarAccordionList>`;
    }
    case 'angular': {
      const attrs = props.map((p) => (p.value === true ? p.attr : p.value === false ? `[${p.prop}]="false"` : `${p.attr}="${p.value}"`));
      return `<war-accordion-list-angular${attrs.map((a) => ` ${a}`).join('')}>\n${children('  ', 'war-accordion-item-angular', '', '')}\n</war-accordion-list-angular>`;
    }
    default: {
      const attrs = props.map((p) => (p.value === true ? p.attr : p.value === false ? '' : `${p.attr}="${p.value}"`)).filter(Boolean);
      return `<war-accordion-list${attrs.map((a) => ` ${a}`).join('')}>\n${children('  ', 'war-accordion-item', '', '')}\n</war-accordion-list>`;
    }
  }
}
export { getAccordionQuickStart as accordionQuickStart };
export { getAccordionConfigDiff as accordionConfigDiff };
export { getGenerateAccordionSource as generateAccordionSource };
