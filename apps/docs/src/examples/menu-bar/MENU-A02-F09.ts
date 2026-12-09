import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A02-F09',
'Scrollable and long menus',
'Forty items scroll.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'file', label: 'File', children: Array.from({ length: 40 }, (_, i) => ({ id: `r${i}`, label: `Recent ${i + 1}` })) }, { id: 'help', label: 'Help' }];
bar.menuOptions = { maxHeight: 220 };
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: Array.from({ length: 40 }, (_, i) => ({ id: `r${i}`, label: `Recent ${i + 1}` })) }, { id: \'help\', label: \'Help\' }];\nbar.menuOptions = { maxHeight: 220 };' },
);
