import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A07-F04',
'Screen-reader announcements',
'Menus announce opening and closing.',
{ setup: ({ bar, log }) => {
bar.menuOptions = { announce: 'polite' };
bar.addEventListener('war-announce', (e) => log((e as CustomEvent<{ message: string }>).detail.message));
},
code: 'bar.menuOptions = { announce: \'polite\' };\nbar.addEventListener(\'war-announce\', (e) => log((e as CustomEvent<{ message: string }>).detail.message));' },
);
