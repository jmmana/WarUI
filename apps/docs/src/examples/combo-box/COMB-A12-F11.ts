import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F11',
  'Cancelable selecting Event',
  'war-selecting is cancelled for Japan.',
  [],
  {
    setup: (box) => {
      box.addEventListener('war-selecting', (e) => {
        if ((e as CustomEvent<{ value: unknown }>).detail.value === 'Japan')
          e.preventDefault();
      });
    },
  },
);
