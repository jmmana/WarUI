import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F16',
  'Safe-Area Insets Support',
  'The sheet keeps clear of notches and home indicators.',
  {
    attributes: [
      ['mobile-mode', 'sheet'],
      ['mobile-breakpoint', '4000'],
    ],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
