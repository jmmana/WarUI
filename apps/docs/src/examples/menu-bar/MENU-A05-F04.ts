import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A05-F04',
'Density and size options',
'Compare densities.',
{ setup: ({ bar, button }) => {
for (const value of ['compact', 'comfortable', 'spacious'] as const) button(value, () => { bar.density = value; });
},
code: 'for (const value of [\'compact\', \'comfortable\', \'spacious\'] as const) button(value, () => { bar.density = value; });' },
);
