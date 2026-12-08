import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A01-F04',
'Prominent title header',
'The large title shrinks once you scroll.',
{ attributes: [['position', 'sticky'], ['variant', 'prominent'], ['page-title', 'Quarterly report']],
setup: ({ frame }) => {
frame();
},
code: 'frame();' },
);
