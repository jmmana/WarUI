import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A01-F09',
'Scroll reading progress',
'The line under the bar shows how far you have read.',
{ attributes: [['position', 'sticky'], ['show-scroll-progress', true]],
setup: ({ frame }) => {
frame();
},
code: 'frame();' },
);
