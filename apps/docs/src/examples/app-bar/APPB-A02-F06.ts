import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A02-F06',
'Dropdown and mega-menu navigation',
'Submenus and a three-column panel.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'p', label: 'Products', columns: 3, children: Array.from({ length: 9 }, (_, i) => ({ id: `p${i}`, label: `Product ${i + 1}` })) }, { id: 'd', label: 'Docs', children: [{ id: 'api', label: 'API' }, { id: 'g', label: 'Guides', children: [{ id: 'i', label: 'Install' }] }] }];
},
code: 'bar.items = [{ id: \'p\', label: \'Products\', columns: 3, children: Array.from({ length: 9 }, (_, i) => ({ id: `p${i}`, label: `Product ${i + 1}` })) }, { id: \'d\', label: \'Docs\', children: [{ id: \'api\', label: \'API\' }, { id: \'g\', label: \'Guides\', children: [{ id: \'i\', label: \'Install\' }] }] }];' },
);
