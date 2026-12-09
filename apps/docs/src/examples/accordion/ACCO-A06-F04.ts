import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A06-F04',
  title: 'Configurable heading levels',
  expected: 'Headers are exposed at the chosen heading level.',
  controls: [
    {
      name: 'level',
      label: 'Level',
      type: 'select',
      default: '4',
      options: [
        { value: '2', label: '2' },
        { value: '4', label: '4' },
      ],
    },
  ],
  markup: (v) => faq({ shipping: ` heading-level="${v.level}"` }),
});
