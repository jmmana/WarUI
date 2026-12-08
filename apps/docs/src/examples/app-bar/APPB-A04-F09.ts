import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A04-F09',
'Escape and layer dismissal',
'Open a menu and press Escape, or close them all.',
{ attributes: [['show-notifications', true]],
setup: ({ bar, button }) => {
bar.userMenuItems = [{ id: 'a', label: 'Profile' }];
bar.user = { name: 'Ada L' };
button('closeAllMenus()', () => bar.closeAllMenus());
},
code: 'bar.userMenuItems = [{ id: \'a\', label: \'Profile\' }];\nbar.user = { name: \'Ada L\' };\nbutton(\'closeAllMenus()\', () => bar.closeAllMenus());' },
);
