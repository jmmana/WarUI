import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F06',
  'Scroll to the first selected option on open',
  'scrollOnOpen positions the list on the first selected option.',
  [],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 5000 },
        (_, i) => `Item ${String(i).padStart(4, '0')}`,
      );
      f.virtualScroll = true;
      f.scrollOnOpen = 'first';
      f.value = ['Item 3000'];
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
          return { open: true };
        },
      ],
    ],
  },
);
