import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A02-F05',
  'Placement and collision',
  'Menus flip and shift near edges.',
  {
    setup: ({ bar, button }) => {
      button('Open upwards', () => {
        bar.menuOptions = { placement: 'top-start' };
      });
      button('Offset 20', () => {
        bar.menuOptions = { offset: 20 };
      });
    },
    code: "button('Open upwards', () => { bar.menuOptions = { placement: 'top-start' }; });\nbutton('Offset 20', () => { bar.menuOptions = { offset: 20 }; });",
  },
);
