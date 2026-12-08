import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A09-F06',
'Numbering systems and digits',
'Badges change digits.',
{ setup: ({ bar, button }) => {
for (const system of ['latn', 'arab', 'thai']) button(system, () => { bar.numberingSystem = system; bar.items = [{ id: 'n', label: 'Alerts', badge: '2048' }]; });
},
code: 'for (const system of [\'latn\', \'arab\', \'thai\']) button(system, () => { bar.numberingSystem = system; bar.items = [{ id: \'n\', label: \'Alerts\', badge: \'2048\' }]; });' },
);
