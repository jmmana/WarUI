import { accordionExample } from '../../lib/accordion-example.js';
import { choice, check } from '../../lib/element-example.js';
import type { WarAccordionCollatorOptions } from '@warlockcode/warui';

export default accordionExample({
  id: 'ACCO-A07-F11',
  title: 'Configurable collation',
  expected:
    'Options apply immediately; custom comparison overrides the collator. Invalid options fall back to defaults with development warnings.',
  controls: [
    check('numeric', 'Numeric ordering'),
    choice('sensitivity', 'Sensitivity', 'variant', [
      'base',
      'accent',
      'case',
      'variant',
    ]),
    choice('caseFirst', 'Case first', 'false', ['upper', 'lower', 'false']),
    check('punctuation', 'Ignore punctuation'),
    check('custom', 'Custom compare by length'),
  ],
  markup: () => '',
  setup(accordion, values, log, button) {
    accordion.items = [
      'Chapter 10',
      'Chapter 2',
      'Chapter 02',
      'chapter １',
      'Álpha',
      'alpha',
      'A-lpha',
    ].map((header, index) => ({
      id: `chapter-${index}`,
      header,
      content: header,
    }));
    accordion.sortBy = 'header';
    accordion.sortDirection = 'asc';
    accordion.sortCollatorOptions = {
      numeric: Boolean(values.numeric),
      sensitivity:
        values.sensitivity as WarAccordionCollatorOptions['sensitivity'],
      caseFirst: values.caseFirst as WarAccordionCollatorOptions['caseFirst'],
      ignorePunctuation: Boolean(values.punctuation),
    };
    if (values.custom)
      accordion.sortCompare = (a, b) =>
        String(a.header).length - String(b.header).length;
    log(
      JSON.stringify(
        new Intl.Collator(
          'en',
          accordion.sortCollatorOptions,
        ).resolvedOptions(),
      ),
    );
    button('Toggle numeric without remounting', () => {
      accordion.sortCollatorOptions = {
        ...accordion.sortCollatorOptions,
        numeric: !accordion.sortCollatorOptions.numeric,
      };
      log(
        JSON.stringify(
          new Intl.Collator(
            'en',
            accordion.sortCollatorOptions,
          ).resolvedOptions(),
        ),
      );
    });
  },
});
