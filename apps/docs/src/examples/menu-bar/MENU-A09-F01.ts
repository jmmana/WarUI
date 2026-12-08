import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A09-F01',
'Right-to-left mirroring',
'The bar, arrows and menus mirror.',
{ setup: ({ bar, button }) => {
for (const dir of ['ltr', 'rtl']) button(dir, () => { bar.setAttribute('dir', dir); });
},
code: 'for (const dir of [\'ltr\', \'rtl\']) button(dir, () => { bar.setAttribute(\'dir\', dir); });' },
);
