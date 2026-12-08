import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F01',
  'Selected Values Rendered as Chips',
  'Chosen values appear as chips.',
  {
    attributes: [multi],
    options: plain,
    props: { value: ['Basil', 'Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
