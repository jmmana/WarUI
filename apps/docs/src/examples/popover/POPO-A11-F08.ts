import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F08',
  'Empty, loading and invalid data states',
  'An empty list, a slow load and invalid input each have their content.',
  {
    attributes: [['close-on-outside', 'false']],
    setup: ({ pop, button }) => {
      button('Empty', () => {
        pop.items = [];
        pop.loading = false;
        pop.error = '';
        void pop.show();
      });
      button('Loading', () => {
        pop.items = undefined;
        pop.loading = true;
        void pop.show();
      });
      button('Invalid', () => {
        pop.loading = false;
        pop.error = 'The data is not a list';
        void pop.show();
      });
    },
    code: "button('Empty', () => { pop.items = []; pop.loading = false; pop.error = ''; void pop.show(); });\nbutton('Loading', () => { pop.items = undefined; pop.loading = true; void pop.show(); });\nbutton('Invalid', () => { pop.loading = false; pop.error = 'The data is not a list'; void pop.show(); });",
  },
);
