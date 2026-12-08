import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A08-F11',
'Divider and elevation presets',
'Hairline, strong and raised.',
{ attributes: [['surface', 'solid']],
setup: ({ bar, button }) => {
for (const value of ['none', 'hairline', 'strong'] as const) button(value, () => { bar.divider = value; });
for (const value of ['none', 'raised'] as const) button(value, () => { bar.elevation = value; });
},
code: 'for (const value of [\'none\', \'hairline\', \'strong\'] as const) button(value, () => { bar.divider = value; });\nfor (const value of [\'none\', \'raised\'] as const) button(value, () => { bar.elevation = value; });' },
);
