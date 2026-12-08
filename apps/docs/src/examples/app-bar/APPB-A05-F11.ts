import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A05-F11',
'Style encapsulation',
'A hostile page rule for buttons does not reach inside.',
{ attributes: [['primary-action', 'Safe']],
setup: ({ stage, el }) => {
stage.append(el('style', 'button { letter-spacing: .5em }'));
},
code: 'stage.append(el(\'style\', \'button { letter-spacing: .5em }\'));' },
);
