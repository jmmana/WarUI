import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A09-F10',
'Localised last-saved time',
'The subtitle formats the timestamp.',
{ attributes: [['page-title', 'Notes'], ['page-subtitle', 'Saved'], ['last-saved-at', '2026-03-21T14:30:00Z']],
setup: ({ bar, button }) => {
for (const lang of ['en-US', 'de-DE', 'ja-JP']) button(lang, () => { bar.lang = lang; });
},
code: 'for (const lang of [\'en-US\', \'de-DE\', \'ja-JP\']) button(lang, () => { bar.lang = lang; });' },
);
