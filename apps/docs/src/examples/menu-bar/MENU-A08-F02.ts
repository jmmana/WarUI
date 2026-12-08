import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A08-F02',
'Light, dark and auto themes',
'Switch one bar.',
{ setup: ({ bar, button }) => {
button('dark', () => bar.setAttribute('data-war-theme', 'dark'));
button('light', () => bar.setAttribute('data-war-theme', 'light'));
},
code: 'button(\'dark\', () => bar.setAttribute(\'data-war-theme\', \'dark\'));\nbutton(\'light\', () => bar.setAttribute(\'data-war-theme\', \'light\'));' },
);
