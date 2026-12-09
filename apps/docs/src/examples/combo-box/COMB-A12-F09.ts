import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F09',
  'Cancelable beforeOpen and beforeClose',
  'While locked, war-before-open is cancelled and the list stays closed.',
  [],
  {
    setup: (box) => {
      box.addEventListener('war-before-open', (e) => {
        if (box.dataset.locked) e.preventDefault();
      });
    },
    actions: [
      [
        'Toggle lock',
        (box) => {
          box.dataset.locked = box.dataset.locked ? '' : '1';
          return { locked: !!box.dataset.locked };
        },
      ],
    ],
  },
);
