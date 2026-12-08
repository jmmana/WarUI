import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A07-F08',
'Tooltips and hover content',
'Tooltips on hover; descriptions are visible to keyboard users.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'a', label: 'Sync', tooltip: 'Last synced today', description: 'today' }];
},
code: 'bar.items = [{ id: \'a\', label: \'Sync\', tooltip: \'Last synced today\', description: \'today\' }];' },
);
