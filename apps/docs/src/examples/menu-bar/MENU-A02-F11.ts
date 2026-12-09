import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A02-F11',
'Programmatic open and close',
'Open menus from code.',
{ setup: ({ bar, button }) => {
button('openMenu("edit")', () => void bar.openMenu('edit'));
button('toggle("file")', () => void bar.toggle('file'));
button('close()', () => void bar.close());
},
code: 'button(\'openMenu("edit")\', () => void bar.openMenu(\'edit\'));\nbutton(\'toggle("file")\', () => void bar.toggle(\'file\'));\nbutton(\'close()\', () => void bar.close());' },
);
