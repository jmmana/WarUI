import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A02-F12',
'Skip to main content',
'Tab into the frame: the skip link appears first.',
{ attributes: [['skip-link-href', '#main']],
setup: ({ stage, el }) => {
stage.append(el('div', 'Main content starts here', { id: 'main', tabindex: '-1' }));
},
code: 'stage.append(el(\'div\', \'Main content starts here\', { id: \'main\', tabindex: \'-1\' }));' },
);
