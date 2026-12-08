import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A03-F04',
'Action cluster with badges',
'Badges cap at 99+.',
{ setup: ({ bar, button }) => {
bar.actions = [{ id: 'inbox', label: 'Inbox', icon: '✉', badge: 3, priority: 1 }, { id: 'help', label: 'Help', icon: '?' }, { id: 'sync', label: 'Sync', icon: '⟳', dot: true }];
button('+50 mail', () => { bar.actions = bar.actions?.map((a) => a.id === 'inbox' ? { ...a, badge: (a.badge ?? 0) + 50 } : a); });
},
code: 'bar.actions = [{ id: \'inbox\', label: \'Inbox\', icon: \'✉\', badge: 3, priority: 1 }, { id: \'help\', label: \'Help\', icon: \'?\' }, { id: \'sync\', label: \'Sync\', icon: \'⟳\', dot: true }];\nbutton(\'+50 mail\', () => { bar.actions = bar.actions?.map((a) => a.id === \'inbox\' ? { ...a, badge: (a.badge ?? 0) + 50 } : a); });' },
);
