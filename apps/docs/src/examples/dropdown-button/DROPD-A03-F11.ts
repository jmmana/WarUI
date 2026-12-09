import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A03-F11',
  'Controlled open state',
  'With controlled, only the application changes open; war-open-change asks for it.',
  {
    setup: ({ d, log, button }) => {
      d.controlled = true;
      d.addEventListener('war-open-change', (event) =>
        log(
          `asked to ${(event as CustomEvent<{ open: boolean }>).detail.open ? 'open' : 'close'}`,
        ),
      );
      button('Application opens', () => {
        d.open = true;
      });
      button('Application closes', () => {
        d.open = false;
      });
    },
    code: "d.controlled = true;\nd.addEventListener('war-open-change', (event) => log(`asked to ${(event as CustomEvent<{ open: boolean }>).detail.open ? 'open' : 'close'}`));\nbutton('Application opens', () => { d.open = true; });\nbutton('Application closes', () => { d.open = false; });",
  },
);
