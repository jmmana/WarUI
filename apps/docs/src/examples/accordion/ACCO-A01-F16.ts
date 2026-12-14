import { check } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F16',
  title: 'Placeholder skeleton items while data loads',
  expected:
    'The loading attribute shows placeholder rows that disappear when the data arrives.',
  controls: [check('loading', 'Loading', true)],
  attributes: (v) => (v.loading ? [['loading', true]] : []),
  markup: () => '',
  setup: (accordion, values, log) => {
    if (values.loading) return;
    accordion.items = [
      { value: 'a', header: 'Loaded', content: 'Data arrived.' },
    ];
    log('data rendered');
  },
});
