import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A01-F05',
  'Outside click and Escape dismissal',
  'Turn rules off; the guard refuses every other close.',
  {
    setup: ({ drop, log, button }) => {
      button('Toggle outside rule', () => {
        drop.closeOnOutside = !drop.closeOnOutside;
        log(`outside ${drop.closeOnOutside}`);
      });
      button('Toggle Escape rule', () => {
        drop.closeOnEscape = !drop.closeOnEscape;
        log(`escape ${drop.closeOnEscape}`);
      });
      button('Guard', () => {
        let n = 0;
        drop.guard = () => ++n % 2 === 0;
        log('guard added');
      });
    },
    code: "button('Toggle outside rule', () => { drop.closeOnOutside = !drop.closeOnOutside; log(`outside ${drop.closeOnOutside}`); });\nbutton('Toggle Escape rule', () => { drop.closeOnEscape = !drop.closeOnEscape; log(`escape ${drop.closeOnEscape}`); });\nbutton('Guard', () => { let n = 0; drop.guard = () => ++n % 2 === 0; log('guard added'); });",
  },
);
