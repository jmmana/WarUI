import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A05-F10',
'Orientation and resize handling',
'Resize the window while a menu is open.',
{ setup: ({ bar }) => {
bar.items = Array.from({ length: 10 }, (_, i) => ({ id: `m${i}`, label: `Menu ${i + 1}`, priority: i === 0 ? 1 : 0, children: [{ id: `m${i}a`, label: `Action ${i + 1}` }] }));
},
code: 'bar.items = Array.from({ length: 10 }, (_, i) => ({ id: `m${i}`, label: `Menu ${i + 1}`, priority: i === 0 ? 1 : 0, children: [{ id: `m${i}a`, label: `Action ${i + 1}` }] }));' },
);
