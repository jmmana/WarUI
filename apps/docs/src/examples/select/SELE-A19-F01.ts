import { selectDemo, plain } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F01',
  'Touch-Friendly Hit Areas',
  'On touch screens rows and buttons are at least 44 pixels high; the size is a token.',
  {
    attributes: [
      ['multiple', true],
      ['clearable', true],
    ],
    options: plain,
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    setup: (el) => el.style.setProperty('--war-select-touch-size', '3rem'),
  },
);
