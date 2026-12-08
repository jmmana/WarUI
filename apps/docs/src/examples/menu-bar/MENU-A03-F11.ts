import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A03-F11',
'Colour and style variants',
'Danger, primary and muted items.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'file', label: 'File', children: [{ id: 'p', label: 'Publish', tone: 'primary' }, { id: 'm', label: 'Draft', tone: 'muted' }, { id: 'd', label: 'Delete', tone: 'danger' }] }, { id: 'help', label: 'Help' }];
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: [{ id: \'p\', label: \'Publish\', tone: \'primary\' }, { id: \'m\', label: \'Draft\', tone: \'muted\' }, { id: \'d\', label: \'Delete\', tone: \'danger\' }] }, { id: \'help\', label: \'Help\' }];' },
);
