import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A14-F01',
  'Tab strip ARIA roles',
  'Every strip is a tablist with tabs that point to their tabpanel.',
  {
    setup: ({ s, log, button }) => {
      const count = (selector: string) =>
        s.shadowRoot?.querySelectorAll(selector).length;
      button('Count roles', () =>
        log(
          `tablists ${count('[role=tablist]')}, tabs ${count('[role=tab]')}, panels ${count('[role=tabpanel]')}`,
        ),
      );
    },
    code: "const count = (selector: string) => s.shadowRoot?.querySelectorAll(selector).length;\nbutton('Count roles', () => log(`tablists ${count('[role=tablist]')}, tabs ${count('[role=tab]')}, panels ${count('[role=tabpanel]')}`));",
  },
);
