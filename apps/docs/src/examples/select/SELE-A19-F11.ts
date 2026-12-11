import { selectKeyboardInset } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F11',
  'Virtual Keyboard Avoidance',
  'The inset comes from the visual viewport so the input stays visible.',
  {
    attributes: [['label', 'Virtual Keyboard Avoidance']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      `inset: ${selectKeyboardInset({ height: 420, offsetTop: 0 }, 800)}px`,
  },
);
