import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F10',
  'Searchable long menus',
  'A search box filters a long menu while typing.',
  {
    setup: ({ d }) => {
      d.searchable = true;
      d.items = [
        'Argentina',
        'Brazil',
        'Chile',
        'Colombia',
        'Ecuador',
        'Mexico',
        'Peru',
        'Uruguay',
      ].map((label) => ({ id: label, label }));
    },
    code: "d.searchable = true;\nd.items = ['Argentina', 'Brazil', 'Chile', 'Colombia', 'Ecuador', 'Mexico', 'Peru', 'Uruguay'].map((label) => ({ id: label, label }));",
  },
);
