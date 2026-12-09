import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F10',
  'Cancelable filtering Event',
  'Cancelling war-filtering keeps the whole list until three characters are typed.',
  [],
  {
    setup: (box) => {
      box.addEventListener('war-filtering', (e) => {
        if ((e as CustomEvent<{ query: string }>).detail.query.length < 3)
          e.preventDefault();
      });
    },
  },
);
