import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A02-F07',
'Open and close animation',
'Pick a transition.',
{ setup: ({ bar, button }) => {
for (const transition of ['fade', 'scale', 'slide', 'none'] as const) button(transition, () => { bar.menuOptions = { transition, duration: 400 }; });
},
code: 'for (const transition of [\'fade\', \'scale\', \'slide\', \'none\'] as const) button(transition, () => { bar.menuOptions = { transition, duration: 400 }; });' },
);
