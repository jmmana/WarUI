import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A01-F01',
'Positioning modes',
'Switch between static, sticky and floating inside the scrolling frame.',
{ setup: ({ bar, button, frame }) => {

frame();
for (const value of ['static', 'sticky'] as const) button(value, () => { bar.position = value; });
},
code: 'frame();\nfor (const value of [\'static\', \'sticky\'] as const) button(value, () => { bar.position = value; });' },
);
