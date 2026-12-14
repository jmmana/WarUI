import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F19',
  'Popup portal teardown and reuse',
  'popup-strategy chooses between lazy, eager and keep-alive popups.',
  [['popup-strategy', 'lazy']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Open and close',
        async (f) => {
          f.show();
          await f.updateComplete;
          f.hide();
          await f.updateComplete;
          return { strategy: f.popupStrategy };
        },
      ],
    ],
  },
);
