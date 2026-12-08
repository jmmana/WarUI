import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F03',
  'Keyboard Navigation and Removal of Chips',
  'ArrowLeft reaches the chips, Delete removes one, Backspace on the field removes the last.',
  {
    attributes: [multi],
    options: plain,
    props: { value: ['Basil', 'Garlic', 'Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
