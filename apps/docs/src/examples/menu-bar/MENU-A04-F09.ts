import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A04-F09',
'Focus handling after actions',
'After a choice focus stays on the bar item or is released.',
{ setup: ({ bar, button }) => {
for (const value of ['trigger', 'previous', 'none'] as const) button(value, () => { bar.focusAfter = value; });
},
code: 'for (const value of [\'trigger\', \'previous\', \'none\'] as const) button(value, () => { bar.focusAfter = value; });' },
);
