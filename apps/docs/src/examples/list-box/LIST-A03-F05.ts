import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A03-F05',
  'Sorting options',
  'Sort by a field, in either direction, or with your own comparer.',
  {
    attributes: [['label', 'Sorting']],
    setup: ({ s, button }) => {
      button('By text, descending', () => {
        s.sortBy = 'text';
        s.sortDirection = 'desc';
      });
      button('By family', () => {
        s.sortBy = 'family';
        s.sortDirection = 'asc';
      });
      button('Shortest first', () => {
        s.comparer = (a, b) => String(a.text).length - String(b.text).length;
      });
    },
    code: "button('By text, descending', () => { s.sortBy = 'text'; s.sortDirection = 'desc'; });\nbutton('By family', () => { s.sortBy = 'family'; s.sortDirection = 'asc'; });\nbutton('Shortest first', () => { s.comparer = (a, b) => String(a.text).length - String(b.text).length; });",
  },
);
