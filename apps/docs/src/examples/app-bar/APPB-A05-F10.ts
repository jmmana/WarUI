import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A05-F10',
'Runtime language changes',
'Language changes while search text stays.',
{ attributes: [['show-search', true], ['search-value', 'budget']],
setup: ({ bar, button }) => {
for (const [lang, dir] of [['en', 'ltr'], ['es', 'ltr'], ['ar', 'rtl']] as const) button(lang, () => { bar.lang = lang; bar.setAttribute('dir', dir); });
},
code: 'for (const [lang, dir] of [[\'en\', \'ltr\'], [\'es\', \'ltr\'], [\'ar\', \'rtl\']] as const) button(lang, () => { bar.lang = lang; bar.setAttribute(\'dir\', dir); });' },
);
