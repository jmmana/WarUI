import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A01-F10',
'Scroll-spy highlighting',
'The active link follows the section in view.',
{ attributes: [['position', 'sticky'], ['scroll-spy', true]],
setup: ({ frame }) => {
frame();
},
code: 'frame();' },
);
