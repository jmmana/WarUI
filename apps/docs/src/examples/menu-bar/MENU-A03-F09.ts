import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A03-F09',
'Dynamic item content',
'A counter updates inside the menu.',
{ setup: ({ bar, button }) => {

let n = 0;
button('New message', () => { bar.items = [{ id: 'in', label: 'Inbox', badge: String(++n), children: [{ id: 'r', label: `Read ${n} messages` }] }]; });
},
code: 'let n = 0;\nbutton(\'New message\', () => { bar.items = [{ id: \'in\', label: \'Inbox\', badge: String(++n), children: [{ id: \'r\', label: `Read ${n} messages` }] }]; });' },
);
