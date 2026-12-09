import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A08-F02',
  'Light and dark synchronisation',
  'Switch the region theme.',
  {
    setup: ({ menu, button }) => {
      button('dark', () => menu.setAttribute('data-war-theme', 'dark'));
      button('light', () => menu.setAttribute('data-war-theme', 'light'));
    },
    code: "button('dark', () => menu.setAttribute('data-war-theme', 'dark'));\nbutton('light', () => menu.setAttribute('data-war-theme', 'light'));",
  },
);
