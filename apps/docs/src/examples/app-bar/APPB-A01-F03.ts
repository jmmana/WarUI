import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A01-F03',
'Headroom auto-hide',
'Scroll down to hide the bar and up to reveal it.',
{ attributes: [['position', 'sticky'], ['hide-on-scroll', true], ['hide-threshold', '60']],
setup: ({ frame }) => {
frame();
},
code: 'frame();' },
);
