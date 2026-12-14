import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F16',
  'State-aware slot class functions',
  'A function receives the slot state, so tags and options can be classed by index or selection.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Class by index',
        async (f) => {
          f.classNames = { tag: (s) => (s.index % 2 ? 'odd' : 'even') };
          await f.updateComplete;
          return { odd: f.shadowRoot?.querySelectorAll('.odd').length };
        },
      ],
    ],
  },
);
