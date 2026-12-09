import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A04-F10',
'Slotted controls',
'Your own controls keep their names and tab order.',
{ setup: ({ bar, el }) => {
bar.append(el('button', 'Mine at the start', { slot: 'start', type: 'button' }), el('button', 'Mine at the end', { slot: 'end', type: 'button', 'aria-label': 'Export data' }));
},
code: 'bar.append(el(\'button\', \'Mine at the start\', { slot: \'start\', type: \'button\' }), el(\'button\', \'Mine at the end\', { slot: \'end\', type: \'button\', \'aria-label\': \'Export data\' }));' },
);
