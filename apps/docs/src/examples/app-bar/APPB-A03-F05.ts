import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A03-F05',
  'User profile menu',
  'Avatar initials open the account menu.',
  {
    setup: ({ bar }) => {
      bar.user = { name: 'Ada Lovelace', email: 'ada@example.com' };
      bar.userMenuItems = [
        { id: 'profile', label: 'Profile' },
        { id: 'out', label: 'Sign out' },
      ];
    },
    code: "bar.user = { name: 'Ada Lovelace', email: 'ada@example.com' };\nbar.userMenuItems = [{ id: 'profile', label: 'Profile' }, { id: 'out', label: 'Sign out' }];",
  },
);
