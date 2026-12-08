import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F01',
  'Role and accessible name',
  'The log shows the role, name and description of the panel.',
  {
    attributes: [
      ['label', 'Delivery options'],
      ['description', 'Choose how to receive the order'],
    ],
    setup: ({ pop, log, button }) => {
      button('Read semantics', () => {
        const panel = pop.shadowRoot?.querySelector('[part="panel"]');
        log(
          `${panel?.getAttribute('role')}: ${panel?.getAttribute('aria-label')} - ${panel?.getAttribute('aria-description')}`,
        );
      });
    },
    code: "button('Read semantics', () => {\n  const panel = pop.shadowRoot?.querySelector('[part=\"panel\"]');\n  log(`${panel?.getAttribute('role')}: ${panel?.getAttribute('aria-label')} - ${panel?.getAttribute('aria-description')}`);\n});",
  },
);
