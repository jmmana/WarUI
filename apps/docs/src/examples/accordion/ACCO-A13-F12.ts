import {
  configureWarAccordionWarnings,
  diagnoseAccordionConfig,
  reportAccordionWarnings,
  resetWarAccordionWarnings,
} from '@warlockcode/warui';
import { accordionExample } from '../../lib/accordion-example.js';
import { check, choice } from '../../lib/element-example.js';

export default accordionExample({
  id: 'ACCO-A13-F12',
  title: 'Warning handler and production stripping',
  expected:
    'The custom handler shows warnings in the readout. Silenced codes produce nothing and a simulated production build emits no warnings at all.',
  controls: [
    choice('silence', 'silence code', 'none', ['none', 'duplicate-id', 'missing-header']),
    check('production', 'simulate production build', false),
  ],
  markup: () => '',
  setup(accordion, values, log) {
    accordion.items = [
      { value: 'a', header: '', content: 'Details' },
      { value: 'a', header: 'Returns', content: 'Details' },
    ];
    const lines: string[] = [];
    configureWarAccordionWarnings({
      handler: (w) => lines.push(`${w.level} ${w.code}: ${w.message}`),
      silence: values.silence === 'none' ? [] : [values.silence as 'duplicate-id'],
      production: Boolean(values.production),
    });
    reportAccordionWarnings(
      diagnoseAccordionConfig({
        items: [
          { value: 'a', header: '' },
          { value: 'a', header: 'Returns' },
        ],
      }),
    );
    resetWarAccordionWarnings();
    log(lines.join('\n') || 'no warnings emitted');
  },
});
