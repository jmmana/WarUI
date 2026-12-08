import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A11-F03',
'Incremental updates',
'Only the badge changes; focus stays.',
{ setup: ({ bar, button }) => {

let n = 0;
button('Update badge', () => { bar.items = [{ id: 'in', label: 'Inbox', badge: String(++n) }, { id: 'h', label: 'Help' }]; });
},
code: 'let n = 0;\nbutton(\'Update badge\', () => { bar.items = [{ id: \'in\', label: \'Inbox\', badge: String(++n) }, { id: \'h\', label: \'Help\' }]; });' },
);
