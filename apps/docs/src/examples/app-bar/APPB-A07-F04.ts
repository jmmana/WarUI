import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A07-F04',
'Focus restoration and single open menu',
'Opening one menu closes the others; Escape returns focus.',
{ attributes: [['show-notifications', true]],
setup: ({ bar, button }) => {
bar.user = { name: 'Ada L' };
bar.userMenuItems = [{ id: 'a', label: 'Profile' }];
button('closeAllMenus()', () => bar.closeAllMenus());
},
code: 'bar.user = { name: \'Ada L\' };\nbar.userMenuItems = [{ id: \'a\', label: \'Profile\' }];\nbutton(\'closeAllMenus()\', () => bar.closeAllMenus());' },
);
