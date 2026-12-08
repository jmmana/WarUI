import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A05-F09',
'Drawer and drill-down panels',
'Collapsed menus drill down inside one panel, or expand as a tree.',
{ attributes: [['breakpoint', '100000']],
setup: ({ bar, button }) => {
bar.items = [{ id: 'file', label: 'File', children: [{ id: 'new', label: 'New', children: [{ id: 'doc', label: 'Document' }, { id: 'more', label: 'More', children: [{ id: 'form', label: 'Form' }] }] }, { id: 'save', label: 'Save' }] }, { id: 'help', label: 'Help' }];
for (const value of ['drilldown', 'tree'] as const) button(value, () => { bar.collapseLayout = value; });
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: [{ id: \'new\', label: \'New\', children: [{ id: \'doc\', label: \'Document\' }, { id: \'more\', label: \'More\', children: [{ id: \'form\', label: \'Form\' }] }] }, { id: \'save\', label: \'Save\' }] }, { id: \'help\', label: \'Help\' }];\nfor (const value of [\'drilldown\', \'tree\'] as const) button(value, () => { bar.collapseLayout = value; });' },
);
