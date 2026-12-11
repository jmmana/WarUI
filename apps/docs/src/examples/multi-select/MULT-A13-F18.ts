import {
  warMultiSelectExample,
  keyState,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F18',
  'Outside-click into iframes',
  'When focus moves into an iframe the panel closes, because iframe presses never reach the page.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo'];
      f.show();
    },
    actions: [
      [
        'Focus an iframe',
        async (f) => {
          const frame = f.ownerDocument.createElement('iframe');
          frame.title = 'Embedded content';
          f.after(frame);
          frame.focus();
          window.dispatchEvent(new Event('blur'));
          await f.updateComplete;
          return keyState(f);
        },
      ],
    ],
  },
);
