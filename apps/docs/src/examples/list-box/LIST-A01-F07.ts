import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F07',
  'Empty and loading states',
  'Empty, loading and error states each show their own message.',
  {
    attributes: [
      ['label', 'States'],
      ['empty-content', 'No orders yet'],
    ],
    setup: ({ s, button }) => {
      button('Empty', () => {
        s.loading = false;
        s.error = '';
        s.items = [];
      });
      button('Loading', () => {
        s.loading = true;
      });
      button('Error', () => {
        s.loading = false;
        s.error = 'Could not load orders.';
      });
    },
    code: "button('Empty', () => { s.loading = false; s.error = ''; s.items = []; });\nbutton('Loading', () => { s.loading = true; });\nbutton('Error', () => { s.loading = false; s.error = 'Could not load orders.'; });",
  },
);
