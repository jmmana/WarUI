import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F11',
  'Automatic Chips-to-Summary Threshold',
  'Above two values the chips turn into a summary.',
  {
    attributes: [multi, ['summary-threshold', '2']],
    options: plain,
    props: { value: ['Basil', 'Mint'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
