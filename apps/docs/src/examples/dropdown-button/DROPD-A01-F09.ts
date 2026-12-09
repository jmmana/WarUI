import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F09',
  'Mega menu and multi-column',
  'The menu lays its entries out in several columns.',
  {
    setup: ({ d }) => {
      d.columns = 3;
      d.items = [
        'Phones',
        'Laptops',
        'Cameras',
        'Audio',
        'Games',
        'Home',
        'Garden',
        'Toys',
        'Books',
      ].map((label) => ({ id: label, label }));
    },
    code: "d.columns = 3;\nd.items = ['Phones', 'Laptops', 'Cameras', 'Audio', 'Games', 'Home', 'Garden', 'Toys', 'Books'].map((label) => ({ id: label, label }));",
  },
);
