import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A09-F02',
'Localised labels',
'Built-in labels follow the language.',
{ attributes: [['show-search', true], ['show-command-trigger', true], ['save-status', 'unsaved']],
setup: ({ bar, button }) => {
for (const lang of ['en', 'es']) button(lang, () => { bar.lang = lang; });
button('Override', () => { bar.messages = { appBarSearch: 'Find anything' }; });
},
code: 'for (const lang of [\'en\', \'es\']) button(lang, () => { bar.lang = lang; });\nbutton(\'Override\', () => { bar.messages = { appBarSearch: \'Find anything\' }; });' },
);
