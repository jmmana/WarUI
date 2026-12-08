import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F02',
  'Removable Chips with Close Button',
  'The x on a chip removes that value.',
  {
    attributes: [multi],
    options: plain,
    props: { value: ['Basil', 'Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    events: ['war-before-remove'],
  },
);
