import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F22',
  'Layout-free server rendering and cheap hydration',
  'hydrated flips after the first client render without recreating nodes.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 1'];
    },
    actions: [['State', (f) => ({ hydrated: f.hydrated })]],
  },
);
