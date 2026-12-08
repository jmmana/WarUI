import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A03-F06',
'Items with trailing content',
'Trailing notes, badges and shortcuts.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'file', label: 'File', children: [{ id: 'a', label: 'Updates', meta: 'v2.1', badge: '3' }, { id: 'b', label: 'Find', shortcut: 'mod+f' }] }, { id: 'help', label: 'Help' }];
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: [{ id: \'a\', label: \'Updates\', meta: \'v2.1\', badge: \'3\' }, { id: \'b\', label: \'Find\', shortcut: \'mod+f\' }] }, { id: \'help\', label: \'Help\' }];' },
);
