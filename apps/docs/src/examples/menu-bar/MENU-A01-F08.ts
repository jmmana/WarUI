import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A01-F08',
'Bar alignment and layout',
'Move the items along the bar.',
{ attributes: [['overflow', 'false']],
setup: ({ bar, button }) => {
for (const value of ['start', 'center', 'end', 'between'] as const) button(value, () => { bar.align = value; });
},
code: 'for (const value of [\'start\', \'center\', \'end\', \'between\'] as const) button(value, () => { bar.align = value; });' },
);
