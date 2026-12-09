import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A01-F01',
'Top-level items from data',
'Add a menu and the bar follows.',
{ setup: ({ bar, button }) => {

let n = 0;
button('Add menu', () => { bar.items = [...(bar.items ?? []), { id: `x${++n}`, label: `Extra ${n}` }]; });
},
code: 'let n = 0;\nbutton(\'Add menu\', () => { bar.items = [...(bar.items ?? []), { id: `x${++n}`, label: `Extra ${n}` }]; });' },
);
