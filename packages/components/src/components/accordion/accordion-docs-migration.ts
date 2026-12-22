import { type Ctor, EVENTS } from './accordion-docs-reference.js';

export type WarAccordionMigrationScenario = 'single' | 'multiple' | 'initial';

export interface WarAccordionMappingRow { from: string; to: string; note?: string }

export interface WarAccordionMigration { legacy: string; warui: string; mapping: WarAccordionMappingRow[]; diff: string[] }


const sample = ['Shipping', 'Returns', 'Warranty'];


/** Class-based collapse markup (data-toggle style) to WarAccordion for one scenario. */
export function getMigrateCollapse(scenario: WarAccordionMigrationScenario): WarAccordionMigration {
  const multiple = scenario === 'multiple';
  const legacy = [
    `<div class="accordion"${multiple ? '' : ' data-parent="#faq"'}>`,
    ...sample.map((h, i) => `  <div class="card"><a data-toggle="collapse" href="#c${i}">${h}</a><div id="c${i}" class="collapse${scenario === 'initial' && i === 0 ? ' show' : ''}">${h} details</div></div>`),
    '</div>',
  ];
  const warui = [
    `<war-accordion-list expand-mode="${multiple ? 'multiple' : 'single'}"${scenario === 'initial' ? ' default-value="shipping"' : ''}>`,
    ...sample.map((h) => `  <war-accordion-item value="${h.toLowerCase()}" header="${h}">${h} details</war-accordion-item>`),
    '</war-accordion-list>',
  ];
  const mapping: WarAccordionMappingRow[] = [
    { from: 'data-parent', to: 'expand-mode="single"', note: 'single open is the default' },
    { from: '(no data-parent)', to: 'expand-mode="multiple"' },
    { from: 'class="collapse show"', to: 'default-value="<id>"' },
    { from: 'shown.bs.collapse / hidden.bs.collapse', to: 'war-expand-end / war-collapse-end' },
    { from: 'data-toggle="collapse" link', to: '<war-accordion-item header>', note: 'the trigger is a real button inside a heading' },
  ];
  return { legacy: legacy.join('\n'), warui: warui.join('\n'), mapping, diff: [...legacy.map((l) => `- ${l}`), ...warui.map((l) => `+ ${l}`)] };
}


export type WarAccordionLibraryPattern = 'headless' | 'material';

/** Prop mapping from compound-component libraries; controlled mode swaps the value rows. */
export function getAccordionLibraryMapping(source: WarAccordionLibraryPattern, controlled: boolean): WarAccordionMappingRow[] {
  const shared: WarAccordionMappingRow[] = [
    { from: source === 'headless' ? '<Accordion.Item value>' : '<Accordion>', to: '<WarAccordionItem value>' },
    { from: source === 'headless' ? '<Accordion.Header>/<Accordion.Trigger>' : '<AccordionSummary>', to: 'WarAccordionItem header (trigger and heading are built in)' },
    { from: source === 'headless' ? '<Accordion.Content>' : '<AccordionDetails>', to: 'panel slot / content' },
    { from: source === 'headless' ? 'type="multiple"' : 'multiple expanded panels', to: 'multiple' },
    { from: source === 'headless' ? 'collapsible' : '(always collapsible)', to: 'collapsible' },
    { from: 'disabled', to: 'disabled' },
  ];
  const value: WarAccordionMappingRow[] = controlled
    ? [{ from: source === 'headless' ? 'value / onValueChange' : 'expanded / onChange', to: 'value + war-value-change', note: 'update value from the handler' }]
    : [{ from: source === 'headless' ? 'defaultValue' : 'defaultExpanded', to: 'defaultValue' }];
  return [...shared, ...value];
}


export interface WarAccordionTranslation {
  config: { expandMode?: 'single' | 'multiple'; collapsible?: boolean; defaultValue?: string | string[]; items?: { value: string; header: string; content: string }[] };
  unmapped: string[];
  errors: string[];
}


/** Translates a legacy options object; unknown options are listed, malformed input yields errors and no config. */
export function getTranslateLegacyAccordionOptions(options: unknown): WarAccordionTranslation {
  if (typeof options !== 'object' || options === null || Array.isArray(options))
    return { config: {}, unmapped: [], errors: ['Options must be an object'] };
  const o = options as Record<string, unknown>;
  const config: WarAccordionTranslation['config'] = {};
  const unmapped: string[] = [];
  const errors: string[] = [];
  for (const [key, value] of Object.entries(o)) {
    switch (key) {
      case 'multiple':
      case 'allowMultiple':
        config.expandMode = value ? 'multiple' : 'single';
        break;
      case 'collapsible':
      case 'allowToggle':
        config.collapsible = Boolean(value);
        break;
      case 'active':
      case 'openIndex': {
        const items = Array.isArray(o.items) ? (o.items as { id?: string; value?: string }[]) : [];
        const pick = (i: unknown) => (typeof i === 'number' ? (items[i]?.id ?? items[i]?.value) : String(i));
        const ids = (Array.isArray(value) ? value : [value]).map(pick).filter((v): v is string => Boolean(v));
        config.defaultValue = Array.isArray(value) ? ids : ids[0];
        break;
      }
      case 'items':
        if (!Array.isArray(value)) errors.push('items must be an array');
        else
          config.items = (value as { id?: string; title?: string; body?: string }[]).map((item, index) => ({
            value: item.id ?? `item-${index}`,
            header: item.title ?? '',
            content: item.body ?? '',
          }));
        break;
      default:
        unmapped.push(key);
    }
  }
  return errors.length ? { config: {}, unmapped, errors } : { config, unmapped, errors };
}


export interface WarAccordionManifest {
  schemaVersion: string;
  modules: { declarations: { name: string; tagName: string; attributes: { name: string; fieldName: string }[]; events: { name: string }[] }[] }[];
}

/** Minimal Custom Elements Manifest generated from the element class. */
export function createCustomElementsManifest(ctor: Ctor): WarAccordionManifest {
  const attributes = [...ctor.elementProperties.entries()]
    .filter(([key, o]) => typeof key === 'string' && o.attribute !== false)
    .map(([key, o]) => ({ name: typeof o.attribute === 'string' ? o.attribute : (key as string).toLowerCase(), fieldName: key as string }));
  return {
    schemaVersion: '1.0.0',
    modules: [{ declarations: [{ name: 'WarAccordion', tagName: 'war-accordion-list', attributes, events: EVENTS.map((e) => ({ name: `war-${e}` })) }] }],
  };
}
export { getMigrateCollapse as migrateCollapse };
export { getAccordionLibraryMapping as accordionLibraryMapping };
export { getTranslateLegacyAccordionOptions as translateLegacyAccordionOptions };
export { createCustomElementsManifest as buildCustomElementsManifest };
