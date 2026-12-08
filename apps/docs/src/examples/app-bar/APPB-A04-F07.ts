import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A04-F07',
'Text zoom and 320 px reflow',
'At large text and a narrow width the links collapse.',
{ setup: ({ bar, stage, button }) => {
bar.actions = [{ id: 'inbox', label: 'Inbox', icon: '✉', badge: 3, priority: 1 }, { id: 'help', label: 'Help', icon: '?' }, { id: 'sync', label: 'Sync', icon: '⟳', dot: true }];
button('320 px at 200 percent', () => { stage.style.maxInlineSize = '320px'; stage.style.fontSize = '200%'; });
},
code: 'bar.actions = [{ id: \'inbox\', label: \'Inbox\', icon: \'✉\', badge: 3, priority: 1 }, { id: \'help\', label: \'Help\', icon: \'?\' }, { id: \'sync\', label: \'Sync\', icon: \'⟳\', dot: true }];\nbutton(\'320 px at 200 percent\', () => { stage.style.maxInlineSize = \'320px\'; stage.style.fontSize = \'200%\'; });' },
);
