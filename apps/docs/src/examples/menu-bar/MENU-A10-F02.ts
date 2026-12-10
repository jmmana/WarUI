import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A10-F02',
  'Roles and permissions',
  'Items are hidden for roles that may not see them.',
  {
    setup: ({ bar, stage, log, button }) => {
      bar.items = [
        { id: 'file', label: 'File', children: [{ id: 'n', label: 'New' }] },
        {
          id: 'admin',
          label: 'Admin',
          roles: ['admin'],
          children: [{ id: 'u', label: 'Users' }],
        },
      ];
      button('Toggle admin', () => {
        bar.roles = bar.roles?.includes('admin') ? [] : ['admin'];
      });
      void stage;
    },
    code: "bar.items = [{ id: 'file', label: 'File', children: [{ id: 'n', label: 'New' }] }, { id: 'admin', label: 'Admin', roles: ['admin'], children: [{ id: 'u', label: 'Users' }] }];\nbutton('Toggle admin', () => { bar.roles = bar.roles?.includes('admin') ? [] : ['admin']; });",
  },
);
