import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A09-F10',
  'Locale-aware sorting and labels',
  'Sorting follows the locale and large numbers abbreviate.',
  {
    attributes: [
      ['label', 'Collation'],
      ['sort-by', 'text'],
    ],
    setup: ({ s, button }) => {
      s.items = [
        { value: '1', text: 'Zeta', amount: 1200000 },
        { value: '2', text: 'Östra', amount: 5400 },
        { value: '3', text: 'Alfa', amount: 98000000 },
      ];
      button('Swedish', () => {
        s.locale = 'sv';
      });
      button('German', () => {
        s.locale = 'de';
      });
      button('Abbreviate', () => {
        s.abbreviate = !s.abbreviate;
      });
    },
    code: "s.items = [{ value: '1', text: 'Zeta', amount: 1200000 }, { value: '2', text: 'Östra', amount: 5400 }, { value: '3', text: 'Alfa', amount: 98000000 }];\nbutton('Swedish', () => { s.locale = 'sv'; });\nbutton('German', () => { s.locale = 'de'; });\nbutton('Abbreviate', () => { s.abbreviate = !s.abbreviate; });",
  },
);
