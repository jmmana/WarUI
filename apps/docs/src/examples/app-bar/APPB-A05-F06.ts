import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A05-F06',
'Right-to-left layout',
'Zones, menus and the back arrow mirror.',
{ attributes: [['show-back-button', true]],
setup: ({ bar, button }) => {
bar.addEventListener('war-back', (e) => e.preventDefault());
for (const dir of ['ltr', 'rtl']) button(dir, () => { bar.setAttribute('dir', dir); });
},
code: 'bar.addEventListener(\'war-back\', (e) => e.preventDefault());\nfor (const dir of [\'ltr\', \'rtl\']) button(dir, () => { bar.setAttribute(\'dir\', dir); });' },
);
