import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A01-F08',
'Bottom navigation layout',
'A bar fixed to the bottom with evenly spread actions.',
{ attributes: [['bottom-layout', 'even'], ['menu-button', 'never']],
setup: ({ bar, button }) => {
bar.actions = [{ id: 'inbox', label: 'Inbox', icon: '✉', badge: 3, priority: 1 }, { id: 'help', label: 'Help', icon: '?' }, { id: 'sync', label: 'Sync', icon: '⟳', dot: true }];
bar.items = [];
bar.visibleActions = 3;
button('Pin to bottom', () => { bar.position = 'bottom'; });
button('Unpin', () => { bar.position = 'static'; });
},
code: 'bar.actions = [{ id: \'inbox\', label: \'Inbox\', icon: \'✉\', badge: 3, priority: 1 }, { id: \'help\', label: \'Help\', icon: \'?\' }, { id: \'sync\', label: \'Sync\', icon: \'⟳\', dot: true }];\nbar.items = [];\nbar.visibleActions = 3;\nbutton(\'Pin to bottom\', () => { bar.position = \'bottom\'; });\nbutton(\'Unpin\', () => { bar.position = \'static\'; });' },
);
