import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A07-F02',
'Keyboard map',
'Every key press is listed.',
{ setup: ({ bar, log }) => {
bar.addEventListener('keydown', (e) => log(`key ${e.key}`));
},
code: 'bar.addEventListener(\'keydown\', (e) => log(`key ${e.key}`));' },
);
