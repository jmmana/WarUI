import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A07-F01',
  'Menu and trigger roles',
  'Inspect the roles of trigger and list.',
  {
    setup: ({ drop, log, button }) => {
      button('Inspect', () => {
        const root = drop.shadowRoot!;
        log(
          `trigger aria-haspopup=${root.querySelector('[part~="trigger"]')?.getAttribute('aria-haspopup')}`,
        );
        log(
          `list role=${root.querySelector('ul')?.getAttribute('role')}, item role=${root.querySelector('[part~="item"]')?.getAttribute('role')}`,
        );
      });
    },
    code: "button('Inspect', () => {\n  const root = drop.shadowRoot!;\n  log(`trigger aria-haspopup=${root.querySelector('[part~=\"trigger\"]')?.getAttribute('aria-haspopup')}`);\n  log(`list role=${root.querySelector('ul')?.getAttribute('role')}, item role=${root.querySelector('[part~=\"item\"]')?.getAttribute('role')}`);\n});",
  },
);
