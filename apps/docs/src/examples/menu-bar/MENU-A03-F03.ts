import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A03-F03',
'Radio groups',
'One of the group is selected.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'file', label: 'File', children: [{ id: 's', label: 'Small', type: 'radio', radioGroup: 'z', checked: true }, { id: 'l', label: 'Large', type: 'radio', radioGroup: 'z' }] }, { id: 'help', label: 'Help' }];
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: [{ id: \'s\', label: \'Small\', type: \'radio\', radioGroup: \'z\', checked: true }, { id: \'l\', label: \'Large\', type: \'radio\', radioGroup: \'z\' }] }, { id: \'help\', label: \'Help\' }];' },
);
