import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F06',
  'Responsive Multi-Line Tag Wrapping',
  'Chips wrap onto new lines in a narrow field.',
  {
    attributes: [multi],
    options: plain,
    props: { value: plain },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) => (el.style.inlineSize = '16rem'),
  },
);
