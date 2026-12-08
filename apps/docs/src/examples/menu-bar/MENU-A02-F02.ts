import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A02-F02',
'Nested submenus',
'Submenus open at each level.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'file', label: 'File', children: [{ id: 'new', label: 'New', children: [{ id: 'doc', label: 'Document' }, { id: 'more', label: 'More', children: [{ id: 'form', label: 'Form' }] }] }, { id: 'save', label: 'Save' }] }, { id: 'help', label: 'Help' }];
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: [{ id: \'new\', label: \'New\', children: [{ id: \'doc\', label: \'Document\' }, { id: \'more\', label: \'More\', children: [{ id: \'form\', label: \'Form\' }] }] }, { id: \'save\', label: \'Save\' }] }, { id: \'help\', label: \'Help\' }];' },
);
