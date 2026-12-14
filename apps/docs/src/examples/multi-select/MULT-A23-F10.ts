import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F10',
  'Virtual keyboard viewport handling',
  'setKeyboardInset publishes --war-ms-keyboard-inset and war-keyboard-visibility-change.',
  [['keyboard-aware', true]],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      ['Keyboard 300px', (f) => ({ inset: f.setKeyboardInset(800, 500) })],
      ['Keyboard hidden', (f) => ({ inset: f.setKeyboardInset(800, 800) })],
    ],
  },
);
