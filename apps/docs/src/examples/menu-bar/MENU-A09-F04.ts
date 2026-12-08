import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A09-F04',
'Dates, times and calendars',
'Dates in menu labels use the chosen language.',
{ setup: ({ bar, button }) => {
const build = () => [{ id: 'd', label: bar.format.date(new Date('2026-03-21')) }];
bar.items = build();
for (const lang of ['en-US', 'ja-JP', 'fa-IR']) button(lang, () => { bar.lang = lang; void bar.updateComplete.then(() => requestAnimationFrame(() => { bar.items = build(); })); });
},
code: 'const build = () => [{ id: \'d\', label: bar.format.date(new Date(\'2026-03-21\')) }];\nbar.items = build();\nfor (const lang of [\'en-US\', \'ja-JP\', \'fa-IR\']) button(lang, () => { bar.lang = lang; void bar.updateComplete.then(() => requestAnimationFrame(() => { bar.items = build(); })); });' },
);
