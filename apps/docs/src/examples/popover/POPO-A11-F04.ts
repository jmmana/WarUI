import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F04',
  'Memory and cleanup',
  'Destroying an open popover removes all of its listeners.',
  {
    setup: ({ pop, log, button }) => {
      button('destroy()', () => {
        log(`listeners before ${pop.diagnostics().listeners}`);
        pop.destroy();
        log(`listeners after ${pop.diagnostics().listeners}`);
      });
    },
    code: "button('destroy()', () => {\n  log(`listeners before ${pop.diagnostics().listeners}`);\n  pop.destroy();\n  log(`listeners after ${pop.diagnostics().listeners}`);\n});",
  },
);
