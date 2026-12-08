import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A04-F06',
'Touch targets',
'44 px controls with clear spacing.',
{ setup: ({ bar }) => {
bar.style.setProperty('--war-appbar-action-size', '44px');
bar.style.setProperty('--war-appbar-actions-gap', '0.75rem');
bar.actions = [{ id: 'inbox', label: 'Inbox', icon: '✉', badge: 3, priority: 1 }, { id: 'help', label: 'Help', icon: '?' }, { id: 'sync', label: 'Sync', icon: '⟳', dot: true }];
},
code: 'bar.style.setProperty(\'--war-appbar-action-size\', \'44px\');\nbar.style.setProperty(\'--war-appbar-actions-gap\', \'0.75rem\');\nbar.actions = [{ id: \'inbox\', label: \'Inbox\', icon: \'✉\', badge: 3, priority: 1 }, { id: \'help\', label: \'Help\', icon: \'?\' }, { id: \'sync\', label: \'Sync\', icon: \'⟳\', dot: true }];' },
);
