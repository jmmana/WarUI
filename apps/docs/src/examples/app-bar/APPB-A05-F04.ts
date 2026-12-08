import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A05-F04',
'Surface presets',
'Six surfaces.',
{ setup: ({ bar, button }) => {
for (const value of ['solid', 'bordered', 'elevated', 'glass', 'transparent', 'brand'] as const) button(value, () => { bar.surface = value; });
},
code: 'for (const value of [\'solid\', \'bordered\', \'elevated\', \'glass\', \'transparent\', \'brand\'] as const) button(value, () => { bar.surface = value; });' },
);
