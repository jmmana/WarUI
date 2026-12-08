import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A05-F12',
'Print adaptation',
'Printing drops controls and fixed positioning, or hides the bar.',
{ attributes: [['primary-action', 'New']],
setup: ({ bar, doc, button }) => {
for (const value of ['clean-static', 'hide', 'as-is'] as const) button(value, () => { bar.printMode = value; });
button('Print preview', () => doc.defaultView?.print());
},
code: 'for (const value of [\'clean-static\', \'hide\', \'as-is\'] as const) button(value, () => { bar.printMode = value; });\nbutton(\'Print preview\', () => doc.defaultView?.print());' },
);
