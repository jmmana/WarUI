import { selectDemo, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F15',
  'Long Label Truncation with Tooltip',
  'Long chips are cut with an ellipsis and show the full text on hover.',
  {
    attributes: [multi],
    options: [
      'A very long label that cannot fit inside one chip at all',
      'Short',
    ],
    props: {
      value: ['A very long label that cannot fit inside one chip at all'],
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
