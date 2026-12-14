import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F06',
  'Panel mode selection: dropdown, bottom sheet, fullscreen',
  'panelModeResolved follows panel-mode, mobile state and the option count.',
  [
    ['panel-mode', 'auto'],
    ['fullscreen-threshold', '5'],
  ],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Mobile',
        (f) => {
          f.updateViewport(400);
          return { mode: f.panelModeResolved };
        },
      ],
      [
        'Desktop',
        (f) => {
          f.updateViewport(1200);
          return { mode: f.panelModeResolved };
        },
      ],
    ],
  },
);
