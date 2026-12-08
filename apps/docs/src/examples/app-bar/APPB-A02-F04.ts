import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A02-F04',
'Priority+ navigation overflow',
'Entries that do not fit move into More.',
{ setup: ({ bar }) => {
bar.items = Array.from({ length: 10 }, (_, i) => ({ id: `s${i}`, label: `Section ${i + 1}`, href: `#s${i}` }));
},
code: 'bar.items = Array.from({ length: 10 }, (_, i) => ({ id: `s${i}`, label: `Section ${i + 1}`, href: `#s${i}` }));' },
);
