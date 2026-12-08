import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F06',
  'Memory and cleanup',
  'Destroying an open dropdown removes its listeners.',
  {
    setup: ({ drop, log, button }) => {
      button('destroy()', () => {
        log(`before ${drop.diagnostics().listeners}`);
        drop.destroy();
        log(`after ${drop.diagnostics().listeners}`);
      });
    },
    code: "button('destroy()', () => { log(`before ${drop.diagnostics().listeners}`); drop.destroy(); log(`after ${drop.diagnostics().listeners}`); });",
  },
);
