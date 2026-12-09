import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F05',
  'Loading text',
  'The list shows a loading message while the provider works.',
  [['loading-text', 'Searching countries']],
  {
    setup: (box) => {
      box.dataSource = async ({ query }) => {
        await new Promise((done) => setTimeout(done, 600));
        return countries.filter((name) =>
          name.toLowerCase().includes(query.toLowerCase()),
        );
      };
    },
  },
);
