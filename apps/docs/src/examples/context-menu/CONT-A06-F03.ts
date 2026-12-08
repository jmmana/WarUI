import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A06-F03',
  'Permission and feature-flag driven visibility',
  'Admin items show only for admins.',
  {
    setup: ({ menu, log, button }) => {
      let admin = false;
      const build = () => {
        menu.items = [
          { id: 'v', label: 'View' },
          { id: 'p', label: 'Permissions', hidden: !admin },
        ];
      };
      build();
      button('Toggle admin', () => {
        admin = !admin;
        build();
        log(`admin ${admin}`);
      });
    },
    code: "let admin = false;\nconst build = () => { menu.items = [{ id: 'v', label: 'View' }, { id: 'p', label: 'Permissions', hidden: !admin }]; };\nbuild();\nbutton('Toggle admin', () => { admin = !admin; build(); log(`admin ${admin}`); });",
  },
);
