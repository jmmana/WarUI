import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A09-F10',
'Locale-aware sorting and labels',
'Menu order follows the language collation.',
{ setup: ({ bar, button }) => {
for (const lang of ['de', 'sv']) button(lang, () => { bar.lang = lang; void bar.updateComplete.then(() => requestAnimationFrame(() => { bar.items = bar.format.sort(['Zoe', 'Ärna', 'Adam']).map((label) => ({ id: label, label })); })); });
},
code: 'for (const lang of [\'de\', \'sv\']) button(lang, () => { bar.lang = lang; void bar.updateComplete.then(() => requestAnimationFrame(() => { bar.items = bar.format.sort([\'Zoe\', \'Ärna\', \'Adam\']).map((label) => ({ id: label, label })); })); });' },
);
