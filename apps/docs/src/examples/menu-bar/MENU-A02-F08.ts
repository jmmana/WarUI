import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A02-F08',
'Mega panels in a menu bar',
'A wide panel with three columns.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'p', label: 'Products', columns: 3, children: Array.from({ length: 9 }, (_, i) => ({ id: `p${i}`, label: `Product ${i + 1}` })) }];
},
code: 'bar.items = [{ id: \'p\', label: \'Products\', columns: 3, children: Array.from({ length: 9 }, (_, i) => ({ id: `p${i}`, label: `Product ${i + 1}` })) }];' },
);
