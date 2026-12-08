import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A08-F10',
'Custom templates and slots',
'A custom empty state.',
{ setup: ({ bar, el }) => {
bar.items = [];
bar.append(el('em', 'Nothing here yet', { slot: 'empty' }));
},
code: 'bar.items = [];\nbar.append(el(\'em\', \'Nothing here yet\', { slot: \'empty\' }));' },
);
