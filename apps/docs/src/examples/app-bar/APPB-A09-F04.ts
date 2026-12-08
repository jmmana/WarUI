import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A09-F04',
'Locale-aware plurals',
'The selection text follows plural rules.',
{ attributes: [['selection-mode', true], ['selected-count', '1']],
setup: ({ bar, button }) => {
button('Add', () => { bar.selectedCount++; });
for (const lang of ['en', 'es']) button(lang, () => { bar.lang = lang; });
},
code: 'button(\'Add\', () => { bar.selectedCount++; });\nfor (const lang of [\'en\', \'es\']) button(lang, () => { bar.lang = lang; });' },
);
