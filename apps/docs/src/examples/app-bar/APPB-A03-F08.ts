import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A03-F08',
'Notification center',
'A badge and your own panel.',
{ attributes: [['show-notifications', true], ['unread-count', '2']],
setup: ({ bar, el }) => {
bar.append(el('p', 'Build finished. Two comments.', { slot: 'notifications-panel' }));
},
code: 'bar.append(el(\'p\', \'Build finished. Two comments.\', { slot: \'notifications-panel\' }));' },
);
