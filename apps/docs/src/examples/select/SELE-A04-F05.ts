import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F05',
  'Function Accessors',
  'Functions compute the label and the value.',
  {
    attributes: [['label', 'Author']],
    options: [
      { first: 'Ada', last: 'Lovelace' },
      { first: 'Alan', last: 'Turing' },
    ],
    props: {
      optionLabel: (p: { first: string; last: string }) =>
        `${p.last}, ${p.first}`,
      optionValue: (p: { last: string }) => p.last,
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
