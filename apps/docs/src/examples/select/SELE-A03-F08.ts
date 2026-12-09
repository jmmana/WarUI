import { selectDemo, multi, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A03-F08',
  "'+N More' Overflow Indicator with Popover",
  'With overflow-popover the +N button opens a list of the hidden values, each removable; Escape closes it.',
  {
    attributes: [multi, ['max-tags', '2'], ['overflow-popover', true]],
    options: plain,
    props: { value: plain },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
