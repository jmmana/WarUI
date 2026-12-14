import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F14',
  'Per-slot className overrides',
  'classNames appends classes to a slot without removing the defaults.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Add classes',
        async (f) => {
          f.classNames = { tag: 'demo-tag', option: 'demo-option' };
          await f.updateComplete;
          return { tags: f.shadowRoot?.querySelectorAll('.demo-tag').length };
        },
      ],
    ],
  },
);
