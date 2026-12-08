import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A06-F09',
  'Empty, loading and error states',
  'Switch between the states.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ drop, button }) => {
      button('Empty', () => {
        drop.items = [];
        drop.loading = false;
        drop.error = '';
        void drop.show();
      });
      button('Loading', () => {
        drop.error = '';
        drop.loading = true;
        void drop.show();
      });
      button('Error', () => {
        drop.loading = false;
        drop.error = 'Server unavailable';
        void drop.show();
      });
    },
    code: "button('Empty', () => { drop.items = []; drop.loading = false; drop.error = ''; void drop.show(); });\nbutton('Loading', () => { drop.error = ''; drop.loading = true; void drop.show(); });\nbutton('Error', () => { drop.loading = false; drop.error = 'Server unavailable'; void drop.show(); });",
  },
);
