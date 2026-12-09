import { warDockExample, addTabs } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F10',
  'Overflow by scrolling',
  'When tabs do not fit, scroll buttons appear and the active tab scrolls into view.',
  {
    setup: ({ s, button }) => {
      addTabs(s, 18);
      button('Activate last tab', () => s.activatePane('extra-18'));
    },
    code: "addTabs(s, 18);\nbutton('Activate last tab', () => s.activatePane('extra-18'));",
  },
);
