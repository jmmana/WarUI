import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F09',
  'Momentum Scrolling in Option Lists',
  'A long list in a sheet scrolls with momentum and does not scroll the page.',
  {
    attributes: [
      ['mobile-mode', 'sheet'],
      ['mobile-breakpoint', '4000'],
    ],
    options: numbered,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
