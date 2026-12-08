import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A04-F01',
  'Outside click and Escape',
  'Turn each rule off and try again.',
  {
    setup: ({ pop, log, button }) => {
      button('Toggle outside rule', () => {
        pop.closeOnOutside = !pop.closeOnOutside;
        log(`outside ${pop.closeOnOutside}`);
      });
      button('Toggle Escape rule', () => {
        pop.closeOnEscape = !pop.closeOnEscape;
        log(`escape ${pop.closeOnEscape}`);
      });
    },
    code: "button('Toggle outside rule', () => { pop.closeOnOutside = !pop.closeOnOutside; log(`outside ${pop.closeOnOutside}`); });\nbutton('Toggle Escape rule', () => { pop.closeOnEscape = !pop.closeOnEscape; log(`escape ${pop.closeOnEscape}`); });",
  },
);
