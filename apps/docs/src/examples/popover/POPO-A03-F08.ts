import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F08',
  'Empty, loading and error states',
  'Switch between the three states.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, button }) => {
      pop.items = [];
      button('Empty', () => {
        pop.loading = false;
        pop.error = '';
        void pop.show();
      });
      button('Loading', () => {
        pop.error = '';
        pop.loading = true;
        void pop.show();
      });
      button('Error', () => {
        pop.loading = false;
        pop.error = 'Server unavailable';
        void pop.show();
      });
    },
    code: "pop.items = [];\nbutton('Empty', () => { pop.loading = false; pop.error = ''; void pop.show(); });\nbutton('Loading', () => { pop.error = ''; pop.loading = true; void pop.show(); });\nbutton('Error', () => { pop.loading = false; pop.error = 'Server unavailable'; void pop.show(); });",
  },
);
