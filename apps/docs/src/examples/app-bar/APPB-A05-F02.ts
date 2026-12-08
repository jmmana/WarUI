import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A05-F02',
'Light, dark and glass themes',
'Toggle the theme; glass stays translucent.',
{ attributes: [['surface', 'glass'], ['show-theme-toggle', true], ['position', 'sticky']],
setup: ({ frame }) => {
frame();
},
code: 'frame();' },
);
