import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A11-F04',
'Memory and cleanup',
'A destroyed bar no longer reacts to shortcuts.',
{ setup: ({ bar, log, button }) => {
button('destroy()', () => { bar.destroy(); log('destroyed: Alt+N does nothing now'); });
},
code: 'button(\'destroy()\', () => { bar.destroy(); log(\'destroyed: Alt+N does nothing now\'); });' },
);
