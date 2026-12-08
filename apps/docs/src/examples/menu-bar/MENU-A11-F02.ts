import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A11-F02',
'Large menus',
'A menu with 5,000 rows renders only a window.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'file', label: 'File', children: Array.from({ length: 5000 }, (_, i) => ({ id: `r${i}`, label: `Row ${i + 1}` })) }, { id: 'help', label: 'Help' }];
bar.menuOptions = { virtual: true, maxHeight: 240 };
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: Array.from({ length: 5000 }, (_, i) => ({ id: `r${i}`, label: `Row ${i + 1}` })) }, { id: \'help\', label: \'Help\' }];\nbar.menuOptions = { virtual: true, maxHeight: 240 };' },
);
