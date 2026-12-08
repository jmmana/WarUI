import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A08-F04',
  'Density and size scales',
  'Combine density with size.',
  {
    attributes: [
      ['heading', 'Scale'],
      ['content', 'Text'],
      ['close-on-outside', 'false'],
    ],
    setup: ({ pop, button }) => {
      button('compact sm', () => {
        pop.density = 'compact';
        pop.size = 'sm';
        void pop.show();
      });
      button('spacious lg', () => {
        pop.density = 'spacious';
        pop.size = 'lg';
        void pop.show();
      });
    },
    code: "button('compact sm', () => { pop.density = 'compact'; pop.size = 'sm'; void pop.show(); });\nbutton('spacious lg', () => { pop.density = 'spacious'; pop.size = 'lg'; void pop.show(); });",
  },
);
