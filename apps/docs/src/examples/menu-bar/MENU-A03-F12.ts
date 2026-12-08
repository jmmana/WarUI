import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A03-F12',
'Confirmation items',
'Delete asks to be chosen twice.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'file', label: 'File', children: [{ id: 'd', label: 'Delete project', tone: 'danger' }] }, { id: 'help', label: 'Help' }];
bar.menuOptions = { confirmDestructive: true, confirmLabel: 'Choose again to delete' };
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: [{ id: \'d\', label: \'Delete project\', tone: \'danger\' }] }, { id: \'help\', label: \'Help\' }];\nbar.menuOptions = { confirmDestructive: true, confirmLabel: \'Choose again to delete\' };' },
);
