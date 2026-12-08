import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A04-F06',
'User-customisable shortcuts',
'Record a new combination for Undo, then press it.',
{ setup: ({ bar, log, button }) => {
button('Record shortcut for Undo', () => { log('press a combination'); void bar.recordShortcut('undo'); });
},
code: 'button(\'Record shortcut for Undo\', () => { log(\'press a combination\'); void bar.recordShortcut(\'undo\'); });' },
);
