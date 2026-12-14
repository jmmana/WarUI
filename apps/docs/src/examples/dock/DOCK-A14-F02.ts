import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A14-F02',
  'Roving tabindex and arrows',
  'One tab per strip is in the tab order; arrows, Home and End move between tabs.',
  {
    setup: ({ s, log, button }) => {
      button('Count tab stops', () =>
        log(
          `tabindex 0: ${s.shadowRoot?.querySelectorAll('[role=tab][tabindex="0"]').length}`,
        ),
      );
    },
    code: "button('Count tab stops', () => log(`tabindex 0: ${s.shadowRoot?.querySelectorAll('[role=tab][tabindex=\"0\"]').length}`));",
  },
);
