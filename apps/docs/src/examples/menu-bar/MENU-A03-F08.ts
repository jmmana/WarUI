import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A03-F08',
'Recent and pinned items',
'Used items move up; pinned ones stay first.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'file', label: 'File', children: [{ id: 'a', label: 'Alpha' }, { id: 'b', label: 'Beta' }, { id: 'c', label: 'Pinned', pinned: true }] }, { id: 'help', label: 'Help' }];
bar.menuOptions = { recent: true };
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: [{ id: \'a\', label: \'Alpha\' }, { id: \'b\', label: \'Beta\' }, { id: \'c\', label: \'Pinned\', pinned: true }] }, { id: \'help\', label: \'Help\' }];\nbar.menuOptions = { recent: true };' },
);
