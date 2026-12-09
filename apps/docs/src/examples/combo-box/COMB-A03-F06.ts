import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F06',
  'Error State and Retry',
  'The first request fails and shows the error text; typing another letter retries and succeeds.',
  [['error-text', 'Could not load. Type again to retry.']],
  {
    setup(box) {
      let calls = 0;
      box.dataSource = async () => {
        if (!calls++) throw new Error('offline');
        return countries;
      };
    },
  },
);
