import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A09-F08',
'Locale switching at run time',
'Language and direction change while check state stays.',
{ attributes: [['max-visible', '1']],
setup: ({ bar, button }) => {
bar.items = [{ id: 'v', label: 'View', children: [{ id: 'g', label: 'Grid', type: 'checkbox', checked: true }] }, { id: 'h', label: 'Help' }];
for (const [lang, dir] of [['en', 'ltr'], ['es', 'ltr'], ['ar', 'rtl']] as const) button(lang, () => { bar.lang = lang; bar.setAttribute('dir', dir); });
},
code: 'bar.items = [{ id: \'v\', label: \'View\', children: [{ id: \'g\', label: \'Grid\', type: \'checkbox\', checked: true }] }, { id: \'h\', label: \'Help\' }];\nfor (const [lang, dir] of [[\'en\', \'ltr\'], [\'es\', \'ltr\'], [\'ar\', \'rtl\']] as const) button(lang, () => { bar.lang = lang; bar.setAttribute(\'dir\', dir); });' },
);
