import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A19-F09',
  'Cancellable before-open and before-close',
  'Calling preventDefault on war-before-open keeps the panel shut.',
  [],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
      f.addEventListener('war-before-open', (e) => {
        if (f.dataset.block === 'true') e.preventDefault();
      });
    },
    actions: [
      [
        'Block and open',
        async (f) => {
          f.dataset.block = 'true';
          f.show();
          await f.updateComplete;
          return { open: f.hasAttribute('data-open') };
        },
      ],
      [
        'Allow and open',
        async (f) => {
          f.dataset.block = 'false';
          f.show();
          await f.updateComplete;
          return { open: f.hasAttribute('data-open') };
        },
      ],
    ],
  },
);
