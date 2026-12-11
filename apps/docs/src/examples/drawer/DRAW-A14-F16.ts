import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F16',
  title: 'Accessibility conformance test helpers',
  description:
    "The testing package includes assertDrawerA11y(), which checks the dialog role, aria-modal, the accessible name, focus trap, Escape handling, return focus and inert background in one call. It uses only open-source logic with no external service. Teams get a single regression gate for the drawer's accessibility contract.",
  expected:
    'The audit passes all rules by default. Each break preset makes exactly one rule fail, with a fix hint. Non-modal mode marks the focus-trap and inert rules as not applicable.',
});
