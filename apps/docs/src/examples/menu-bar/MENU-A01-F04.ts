import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A01-F04',
'Icons and badges',
'Icons and counters on top items.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'in', label: 'Inbox', icon: '✉', badge: '12' }, { id: 'set', label: 'Settings', icon: '⚙' }];
},
code: 'bar.items = [{ id: \'in\', label: \'Inbox\', icon: \'✉\', badge: \'12\' }, { id: \'set\', label: \'Settings\', icon: \'⚙\' }];' },
);
