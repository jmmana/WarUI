import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A03-F06',
'Action overflow on narrow bars',
'Narrow the bar: only the highest priority action stays.',
{ setup: ({ bar, stage, button }) => {
bar.actions = [{ id: 'inbox', label: 'Inbox', icon: '✉', badge: 3, priority: 1 }, { id: 'help', label: 'Help', icon: '?' }, { id: 'sync', label: 'Sync', icon: '⟳', dot: true }];
button('Narrow', () => { stage.style.maxInlineSize = '420px'; });
button('Wide', () => { stage.style.maxInlineSize = ''; });
},
code: 'bar.actions = [{ id: \'inbox\', label: \'Inbox\', icon: \'✉\', badge: 3, priority: 1 }, { id: \'help\', label: \'Help\', icon: \'?\' }, { id: \'sync\', label: \'Sync\', icon: \'⟳\', dot: true }];\nbutton(\'Narrow\', () => { stage.style.maxInlineSize = \'420px\'; });\nbutton(\'Wide\', () => { stage.style.maxInlineSize = \'\'; });' },
);
