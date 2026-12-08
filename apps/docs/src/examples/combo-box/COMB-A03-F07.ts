import { warComboBoxExample, countries } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F07',
  'Debounced server filtering',
  'The provider is called 600 ms after typing stops, from two characters on.',
  [
    ['debounce', '600'],
    ['min-length', '2'],
  ],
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
