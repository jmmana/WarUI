import { choice } from '../../lib/element-example.js';
import { accordionExample } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A01-F02',
  title: 'Data-driven items',
  expected:
    'One item renders per array entry using the mapped fields, as text.',
  controls: [
    choice('field', 'header-field', 'question', ['question', 'header']),
  ],
  attributes: (v) => [['header-field', String(v.field)]],
  markup: () => '',
  setup: (accordion) => {
    accordion.items = [
      {
        question: 'Where is my order?',
        header: 'Order',
        content: 'In transit.',
      },
      {
        question: 'Can I pay later?',
        header: 'Payment',
        content: '<b>Yes</b>',
      },
    ];
  },
});
