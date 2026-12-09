import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A07-F05',
  'Search combobox pattern',
  'Arrows move through the listbox and Enter chooses.',
  {
    attributes: [
      ['show-search', true],
      ['menu-button', 'never'],
    ],
    setup: ({ bar }) => {
      bar.items = [];
      bar.searchResults = ['Alpha', 'Beta', 'Gamma'].map((label) => ({
        id: label,
        label,
      }));
    },
    code: "bar.items = [];\nbar.searchResults = ['Alpha', 'Beta', 'Gamma'].map((label) => ({ id: label, label }));",
  },
);
