import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F02',
  'Promise data provider',
  'Typing asks an asynchronous provider for the options.',
  [],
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
