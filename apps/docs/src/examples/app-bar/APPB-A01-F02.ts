import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A01-F02',
'Scroll elevation and frosted glass',
'Scroll the frame: the bar gains a shadow and blur.',
{ attributes: [['position', 'sticky'], ['elevate-on-scroll', true], ['glass-on-scroll', true], ['scroll-threshold', '16']],
setup: ({ frame }) => {
frame();
},
code: 'frame();' },
);
