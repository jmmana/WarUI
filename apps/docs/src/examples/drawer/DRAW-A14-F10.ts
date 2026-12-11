import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A14-F10',
  title: 'Cypress custom commands',
  description:
    "An optional Cypress plugin registers chainable commands: cy.warDrawer(name), .warOpen(), .warClose(reason), .warShould('be.open') and .warTabCycle(). It also enables test mode in support files. Cypress users get the same reliability as the other harnesses.",
  expected:
    'The replay panel shows each command with a before and after DOM snapshot thumbnail of the live drawer state.',
});
