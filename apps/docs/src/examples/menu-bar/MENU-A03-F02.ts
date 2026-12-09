import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A03-F02',
'Checkbox items',
'A check mark toggles.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'file', label: 'File', children: [{ id: 'wrap', label: 'Word wrap', type: 'checkbox', checked: true }] }, { id: 'help', label: 'Help' }];
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: [{ id: \'wrap\', label: \'Word wrap\', type: \'checkbox\', checked: true }] }, { id: \'help\', label: \'Help\' }];' },
);
