import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A05-F01',
'Overflow into a more menu',
'Menus that do not fit move into More; the first has priority.',
{ setup: ({ bar }) => {
bar.items = Array.from({ length: 14 }, (_, i) => ({ id: `m${i}`, label: `Menu ${i + 1}`, priority: i === 0 ? 1 : 0, children: [{ id: `m${i}a`, label: `Action ${i + 1}` }] }));
},
code: 'bar.items = Array.from({ length: 14 }, (_, i) => ({ id: `m${i}`, label: `Menu ${i + 1}`, priority: i === 0 ? 1 : 0, children: [{ id: `m${i}a`, label: `Action ${i + 1}` }] }));' },
);
