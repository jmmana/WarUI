import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A10-F01',
'Plain JavaScript usage',
'Listen to DOM events and call methods.',
{ setup: ({ bar, button }) => {
button('execute("help")', () => bar.execute('help'));
},
code: 'button(\'execute("help")\', () => bar.execute(\'help\'));' },
);
