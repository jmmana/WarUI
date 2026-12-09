import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A04-F13',
  'Loading Template and Incremental Load Indicator',
  'A loading row is shown while the data source works.',
  [['loading-text', 'Looking up countries…']],
  {
    setup(box) {
      box.dataSource = () =>
        new Promise<string[]>((resolve) =>
          setTimeout(() => resolve(countries), 1500),
        );
    },
  },
);
