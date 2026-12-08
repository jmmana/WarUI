import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A04-F10',
'Global access key and menu toggle',
'Press F9 anywhere to focus the bar.',
{ attributes: [['activation-key', 'F9']],
setup: ({ stage, el }) => {
stage.append(el('input', '', { 'aria-label': 'Type here, then press F9' }));
},
code: 'stage.append(el(\'input\', \'\', { \'aria-label\': \'Type here, then press F9\' }));' },
);
