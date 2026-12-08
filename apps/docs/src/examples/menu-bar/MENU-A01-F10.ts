import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A01-F10',
'Vertical and horizontal orientation',
'Arrows follow the orientation.',
{ setup: ({ bar, button }) => {
for (const value of ['horizontal', 'vertical'] as const) button(value, () => { bar.orientation = value; });
},
code: 'for (const value of [\'horizontal\', \'vertical\'] as const) button(value, () => { bar.orientation = value; });' },
);
