import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A06-F11',
'Events and imperative API',
'Every action logs an event.',
{ setup: ({ bar, button }) => {
button('execute("new")', () => bar.execute('new'));
button('openMenu("view")', () => void bar.openMenu('view'));
},
code: 'button(\'execute("new")\', () => bar.execute(\'new\'));\nbutton(\'openMenu("view")\', () => void bar.openMenu(\'view\'));' },
);
