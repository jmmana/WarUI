import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F14',
  title: 'Expected behaviour panel with executable checks',
  description:
    "Each docs example has an 'Expected behaviour' panel that lists plain-language statements. Examples are 'Escape closes the drawer' and 'Focus returns to the trigger'. Each statement can be run as a live check against the current playground configuration, so the docs act as a verifiable specification.",
  expected:
    'Statements reword themselves to match the configuration. Running them drives the live drawer through the harness and marks each one passed or failed, with timing.',
});
