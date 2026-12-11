import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A11-F19',
  'Type-ahead in virtualized and paged lists',
  'typeAhead jumps to the next label starting with the typed prefix.',
  [],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 5000 },
        (_, i) => `Item ${String(i).padStart(4, '0')}`,
      );
      f.virtualScroll = true;
      f.show();
    },
    actions: [['Type 7', (f) => ({ index: f.typeAhead('I') })]],
  },
);
