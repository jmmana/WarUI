import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A03-F01',
'Command items',
'Commands raise war-command and can keep the menu open.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'file', label: 'File', children: [{ id: 'save', label: 'Save' }, { id: 'pin', label: 'Pin (stays)', keepOpen: true }] }, { id: 'help', label: 'Help' }];
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: [{ id: \'save\', label: \'Save\' }, { id: \'pin\', label: \'Pin (stays)\', keepOpen: true }] }, { id: \'help\', label: \'Help\' }];' },
);
