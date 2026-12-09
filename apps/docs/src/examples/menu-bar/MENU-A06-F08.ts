import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A06-F08',
'Toolbar synchronisation',
'A toolbar button and the menu run the same command.',
{ setup: ({ bar, button }) => {

button('Undo (toolbar)', () => bar.execute('undo'));
},
code: 'button(\'Undo (toolbar)\', () => bar.execute(\'undo\'));' },
);
