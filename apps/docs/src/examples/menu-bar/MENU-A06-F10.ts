import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A06-F10',
'Persistence of user choices',
'Toggle, reload, and the check stays.',
{ attributes: [['persist-key', 'menu-demo']],
setup: ({ bar, button }) => {
bar.items = [{ id: 'file', label: 'File', children: [{ id: 'minimap', label: 'Minimap', type: 'checkbox' }] }, { id: 'help', label: 'Help' }];
button('reset()', () => bar.reset());
},
code: 'bar.items = [{ id: \'file\', label: \'File\', children: [{ id: \'minimap\', label: \'Minimap\', type: \'checkbox\' }] }, { id: \'help\', label: \'Help\' }];\nbutton(\'reset()\', () => bar.reset());' },
);
