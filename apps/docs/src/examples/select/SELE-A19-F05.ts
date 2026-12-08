import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F05',
  'Full-Screen Picker Mode',
  'The list covers the screen.',
  {
    attributes: [
      ['mobile-mode', 'fullscreen'],
      ['mobile-breakpoint', '4000'],
      ['searchable', true],
      ['multiple', true],
      ['confirm-selection', true],
    ],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
