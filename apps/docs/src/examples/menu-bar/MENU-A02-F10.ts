import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A02-F10',
'Menu search and filter',
'Type to filter inside a menu.',
{ setup: ({ bar }) => {
bar.menuOptions = { searchable: true };
},
code: 'bar.menuOptions = { searchable: true };' },
);
