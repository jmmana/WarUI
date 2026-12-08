import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A01-F07',
'Item templates',
'A custom renderer for top items.',
{ setup: ({ bar }) => {
bar.itemTemplate = (item) => `[${item.label}]`;
},
code: 'bar.itemTemplate = (item) => `[${item.label}]`;' },
);
