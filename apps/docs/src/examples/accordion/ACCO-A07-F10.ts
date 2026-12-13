import { accordionExample } from '../../lib/accordion-example.js';
import { choice, check } from '../../lib/element-example.js';
import type { WarAccordionSortDirection } from '@warlockcode/warui';

export default accordionExample({
  id: 'ACCO-A07-F10',
  title: 'Locale-aware ordering',
  expected:
    'Locale changes reorder departments while keyed expansion and focus remain stable; missing values sort last.',
  controls: [
    choice('locale', 'Sort locale', 'en', ['en', 'sv', 'de', 'tr', 'ar', 'zh']),
    choice('direction', 'Sort direction', 'asc', ['asc', 'desc', 'none']),
    check('naive', 'Compare with code-point sort'),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = [
      'Ärenden',
      'Zoology',
      'Accounting',
      'Översikt',
      'İnsan',
      'Istanbul',
      'Équipe',
      'Engineering',
      'العربية',
      '中文',
      '日本語',
      'Sales',
    ].map((header, index) => ({
      id: `department-${index}`,
      header,
      content: header,
    }));
    accordion.sortBy = 'header';
    accordion.sortLocale = String(values.locale);
    accordion.sortDirection = values.direction as WarAccordionSortDirection;
    accordion.defaultExpanded = ['department-0'];
    if (values.naive)
      accordion.sortCompare = (a, b) =>
        String(a.header) < String(b.header)
          ? -1
          : String(a.header) > String(b.header)
            ? 1
            : 0;
    accordion.addEventListener('sort', (event) =>
      log(JSON.stringify((event as CustomEvent).detail)),
    );
    button('Reverse direction without remounting', () => {
      accordion.sortDirection =
        accordion.sortDirection === 'asc' ? 'desc' : 'asc';
    });
  },
});
