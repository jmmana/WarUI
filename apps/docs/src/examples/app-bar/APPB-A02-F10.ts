import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A02-F10',
'Scrollable pill navigation',
'Swipe sideways; links stay on one line.',
{ attributes: [['overflow-behavior', 'scroll'], ['current-href', '#s1']],
setup: ({ bar }) => {
bar.items = Array.from({ length: 12 }, (_, i) => ({ id: `s${i}`, label: `Topic ${i + 1}`, href: `#s${i}` }));
},
code: 'bar.items = Array.from({ length: 12 }, (_, i) => ({ id: `s${i}`, label: `Topic ${i + 1}`, href: `#s${i}` }));' },
);
