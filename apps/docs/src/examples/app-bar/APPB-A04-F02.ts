import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A04-F02',
'Roving toolbar keyboard mode',
'Tab enters once; arrows move between controls.',
{ attributes: [['toolbar-navigation', true], ['menu-button', 'never'], ['primary-action', 'New']],
setup: ({ bar }) => {
bar.actions = [{ id: 'inbox', label: 'Inbox', icon: '✉', badge: 3, priority: 1 }, { id: 'help', label: 'Help', icon: '?' }, { id: 'sync', label: 'Sync', icon: '⟳', dot: true }];
bar.items = [];
},
code: 'bar.actions = [{ id: \'inbox\', label: \'Inbox\', icon: \'✉\', badge: 3, priority: 1 }, { id: \'help\', label: \'Help\', icon: \'?\' }, { id: \'sync\', label: \'Sync\', icon: \'⟳\', dot: true }];\nbar.items = [];' },
);
