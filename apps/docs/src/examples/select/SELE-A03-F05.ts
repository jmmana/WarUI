import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F05',
  'Clear-All Selected Values',
  'One button removes every chip.',
  {
    attributes: [multi, ['clearable', true]],
    options: plain,
    props: { value: ['Basil', 'Garlic', 'Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
