import { warDockExample, addTabs } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A03-F11',
  'Overflow menu',
  'The overflow menu lists every tab of the group and activates the one you pick.',
  {
    attributes: [['overflow', 'menu']],
    setup: ({ s, button }) => {
      addTabs(s, 18);
      button('Activate document-9.ts', () => s.activatePane('extra-9'));
    },
    code: "addTabs(s, 18);\nbutton('Activate document-9.ts', () => s.activatePane('extra-9'));",
  },
);
