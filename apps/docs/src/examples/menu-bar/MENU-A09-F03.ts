import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A09-F03',
'Locale number formatting',
'Numeric badges follow the locale.',
{ setup: ({ bar, button }) => {
const build = () => [{ id: 'in', label: 'Inbox', badge: '1234567' }];
bar.items = build();
for (const lang of ['en-US', 'de-DE']) button(lang, () => { bar.lang = lang; bar.items = build(); });
},
code: 'const build = () => [{ id: \'in\', label: \'Inbox\', badge: \'1234567\' }];\nbar.items = build();\nfor (const lang of [\'en-US\', \'de-DE\']) button(lang, () => { bar.lang = lang; bar.items = build(); });' },
);
