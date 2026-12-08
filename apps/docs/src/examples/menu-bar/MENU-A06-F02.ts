import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A06-F02',
'Role and permission rules',
'The admin menu follows the role.',
{ setup: ({ bar, button }) => {

bar.items = [{ id: 'home', label: 'Home' }, { id: 'admin', label: 'Admin', roles: ['admin'] }];
button('Sign in as admin', () => { bar.roles = ['admin']; });
button('Sign out', () => { bar.roles = []; });
},
code: 'bar.items = [{ id: \'home\', label: \'Home\' }, { id: \'admin\', label: \'Admin\', roles: [\'admin\'] }];\nbutton(\'Sign in as admin\', () => { bar.roles = [\'admin\']; });\nbutton(\'Sign out\', () => { bar.roles = []; });' },
);
