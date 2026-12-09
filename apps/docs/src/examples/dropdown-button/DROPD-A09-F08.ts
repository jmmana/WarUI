import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F08',
  'Empty, loading and invalid data states',
  'Empty data, loading and malformed entries are all handled.',
  {
    setup: ({ d, button }) => {
      button('Empty', () => {
        d.items = [];
        void d.show();
      });
      button('Invalid entries', () => {
        d.items = [
          null,
          { label: 'no id' },
          { id: 'ok', label: 'The only valid one' },
        ] as never;
        void d.show();
      });
      button('Loading', () => {
        d.items = undefined;
        d.loading = true;
        void d.show();
      });
    },
    code: "button('Empty', () => { d.items = []; void d.show(); });\nbutton('Invalid entries', () => { d.items = [null, { label: 'no id' }, { id: 'ok', label: 'The only valid one' }] as never; void d.show(); });\nbutton('Loading', () => { d.items = undefined; d.loading = true; void d.show(); });",
  },
);
