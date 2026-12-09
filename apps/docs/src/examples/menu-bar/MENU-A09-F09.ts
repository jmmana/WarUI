import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A09-F09',
'Currency and unit localisation',
'Prices in labels follow the locale.',
{ setup: ({ bar, button }) => {
const build = () => [{ id: 'c', label: bar.format.currency(1299.5, 'EUR') }, { id: 'u', label: bar.format.unit(42, 'kilometer') }];
bar.items = build();
for (const lang of ['en-GB', 'fr-FR']) button(lang, () => { bar.lang = lang; void bar.updateComplete.then(() => requestAnimationFrame(() => { bar.items = build(); })); });
},
code: 'const build = () => [{ id: \'c\', label: bar.format.currency(1299.5, \'EUR\') }, { id: \'u\', label: bar.format.unit(42, \'kilometer\') }];\nbar.items = build();\nfor (const lang of [\'en-GB\', \'fr-FR\']) button(lang, () => { bar.lang = lang; void bar.updateComplete.then(() => requestAnimationFrame(() => { bar.items = build(); })); });' },
);
