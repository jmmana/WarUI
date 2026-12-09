import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A02-F06',
'Close rules',
'Choose what closes a menu.',
{ setup: ({ bar, log, button }) => {
button('Keep on select', () => { bar.menuOptions = { closeOnSelect: false }; log('select keeps open'); });
button('Keep on outside click', () => { bar.menuOptions = { closeOnOutside: false }; log('outside keeps open'); });
},
code: 'button(\'Keep on select\', () => { bar.menuOptions = { closeOnSelect: false }; log(\'select keeps open\'); });\nbutton(\'Keep on outside click\', () => { bar.menuOptions = { closeOnOutside: false }; log(\'outside keeps open\'); });' },
);
