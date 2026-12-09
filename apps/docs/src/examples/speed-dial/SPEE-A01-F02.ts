import { warSpeedDialExample } from '../../lib/speed-dial-example.js';

export default warSpeedDialExample(
  'SPEE-A01-F02',
  'Controlled and uncontrolled open state modes',
  'Uncontrolled by default; controlled leaves open to the application.',
  {
    setup: ({ d, log, button }) => {
      d.controlled = true;
      d.addEventListener('war-open-change', (event) => {
        const { open } = (event as CustomEvent<{ open: boolean }>).detail;
        log(
          `user asked to ${open ? 'open' : 'close'}; the application decides`,
        );
        d.open = open;
      });
      button('Back to uncontrolled', () => {
        d.controlled = false;
      });
    },
    code: "d.controlled = true;\nd.addEventListener('war-open-change', (event) => {\n  const { open } = (event as CustomEvent<{ open: boolean }>).detail;\n  log(`user asked to ${open ? 'open' : 'close'}; the application decides`);\n  d.open = open;\n});\nbutton('Back to uncontrolled', () => { d.controlled = false; });",
  },
);
