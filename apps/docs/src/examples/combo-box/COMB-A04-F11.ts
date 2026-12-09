import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F11',
  'Popup Header and Footer Templates',
  'Templates add a header and a footer to the list.',
  [],
  {
    setup: (box) => {
      box.headerTemplate = () => 'Where do you live?';
      box.footerTemplate = (count) => `${count} countries`;
    },
  },
);
