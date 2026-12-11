import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F26',
  'Cancelable keydown hook for intercepting default keys',
  'war-before-key-action reports the resolved action; preventing it blocks that behaviour.',
  [],
  {
    setup: (f) => {
      f.options = ['Admin', 'Editor', 'Viewer'];
      f.addEventListener('war-before-key-action', (e) => {
        if ((e as CustomEvent<{ action: string }>).detail.action === 'toggle')
          e.preventDefault();
      });
      f.show();
    },
    actions: [
      ['Down', (f) => pressKey(f, 'ArrowDown')],
      ['Enter (blocked)', (f) => pressKey(f, 'Enter')],
    ],
  },
);
