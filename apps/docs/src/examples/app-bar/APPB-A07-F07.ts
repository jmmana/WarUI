import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A07-F07',
'Focus outlines',
'Tab through; tune the ring with tokens.',
{ setup: ({ bar }) => {
bar.style.setProperty('--war-appbar-focus-ring-width', '3px');
bar.style.setProperty('--war-appbar-focus-ring-offset', '2px');
bar.style.setProperty('--war-appbar-focus-ring-color', 'var(--war-color-danger)');
bar.actions = [{ id: 'inbox', label: 'Inbox', icon: '✉', badge: 3, priority: 1 }, { id: 'help', label: 'Help', icon: '?' }, { id: 'sync', label: 'Sync', icon: '⟳', dot: true }];
},
code: 'bar.style.setProperty(\'--war-appbar-focus-ring-width\', \'3px\');\nbar.style.setProperty(\'--war-appbar-focus-ring-offset\', \'2px\');\nbar.style.setProperty(\'--war-appbar-focus-ring-color\', \'var(--war-color-danger)\');\nbar.actions = [{ id: \'inbox\', label: \'Inbox\', icon: \'✉\', badge: 3, priority: 1 }, { id: \'help\', label: \'Help\', icon: \'?\' }, { id: \'sync\', label: \'Sync\', icon: \'⟳\', dot: true }];' },
);
