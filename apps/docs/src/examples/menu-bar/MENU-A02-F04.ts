import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A02-F04',
'Safe pointer triangle',
'A grace period keeps a submenu while the pointer crosses other items.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'file', label: 'File', children: [{ id: 'new', label: 'New', children: [{ id: 'doc', label: 'Document' }, { id: 'more', label: 'More', children: [{ id: 'form', label: 'Form' }] }] }, { id: 'save', label: 'Save' }] }, { id: 'help', label: 'Help' }];
bar.menuOptions = { safeDelay: 450 };
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: [{ id: \'new\', label: \'New\', children: [{ id: \'doc\', label: \'Document\' }, { id: \'more\', label: \'More\', children: [{ id: \'form\', label: \'Form\' }] }] }, { id: \'save\', label: \'Save\' }] }, { id: \'help\', label: \'Help\' }];\nbar.menuOptions = { safeDelay: 450 };' },
);
