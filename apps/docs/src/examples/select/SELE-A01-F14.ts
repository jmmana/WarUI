import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F14',
  'Keyboard clearing',
  'Focus the trigger and press Delete or Backspace.',
  {
    attributes: [
      ['clearable', true],
      ['default-value', 'cherry'],
    ],
    events: ['war-change'],
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
