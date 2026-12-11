import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F25',
  'Live region announcements for keyboard actions',
  'A polite live region says what each keyboard action did; the messages are templates you can override.',
  [],
  {
    setup: (f) => {
      f.options = ['Admin', 'Editor', 'Viewer'];
      f.maxSelected = 2;
      f.keyAnnouncements = { selected: 'Added {label}' };
      f.show();
    },
    actions: [
      ['Down', (f) => pressKey(f, 'ArrowDown')],
      ['Enter', (f) => pressKey(f, 'Enter')],
    ],
  },
);
