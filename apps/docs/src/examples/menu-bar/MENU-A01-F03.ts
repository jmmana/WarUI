import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A01-F03',
'Separators and group labels',
'A separator in the bar and headings inside menus.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'f', label: 'File', children: [{ id: 'h', label: 'Recent', type: 'label' }, { id: 'a', label: 'a.txt' }, { id: 's', label: '', type: 'separator' }, { id: 'q', label: 'Quit' }] }, { id: 'sep', label: '', type: 'separator' }, { id: 'help', label: 'Help' }];
},
code: 'bar.items = [{ id: \'f\', label: \'File\', children: [{ id: \'h\', label: \'Recent\', type: \'label\' }, { id: \'a\', label: \'a.txt\' }, { id: \'s\', label: \'\', type: \'separator\' }, { id: \'q\', label: \'Quit\' }] }, { id: \'sep\', label: \'\', type: \'separator\' }, { id: \'help\', label: \'Help\' }];' },
);
