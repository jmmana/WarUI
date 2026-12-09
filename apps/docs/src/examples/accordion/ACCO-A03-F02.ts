import { accordionExample, faq } from '../../lib/accordion-example.js';

export default accordionExample({
  id: 'ACCO-A03-F02',
  title: 'Indicator position: start or end',
  expected: 'The chevron sits at the chosen side of every header.',
  controls: [
    {
      name: 'position',
      label: 'Position',
      type: 'select',
      default: 'start',
      options: [
        { value: 'start', label: 'start' },
        { value: 'end', label: 'end' },
      ],
    },
  ],
  markup: (v) =>
    faq(
      Object.fromEntries(
        ['shipping', 'returns', 'warranty'].map((name) => [
          name,
          ` indicator-position="${v.position}"`,
        ]),
      ),
    ),
});
