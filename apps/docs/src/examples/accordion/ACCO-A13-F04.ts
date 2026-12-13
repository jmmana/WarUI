import {
  WarAccordion,
  buildAccordionApiReference,
  filterAccordionApi,
  type WarAccordionApiSection,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F04',
  title: 'Generated API reference',
  expected:
    'Filtering by section and searching by name narrow the table immediately. Rows come from the element class, not from hand-written text.',
  controls: [
    choice('section', 'section', 'props', ['props', 'events', 'methods', 'slots', 'cssVars', 'parts']),
    choice('query', 'search', '', ['', 'expand', 'focus', 'value']),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = [{ value: 'a', header: 'Shipping', content: 'Details' }];
    const rows = filterAccordionApi(buildAccordionApiReference(WarAccordion as never), {
      section: values.section as WarAccordionApiSection,
      query: String(values.query),
    });
    log(rows.map((r) => `${r.name} -- ${r.detail}`).join('\n') || 'no matches');
  },
});
