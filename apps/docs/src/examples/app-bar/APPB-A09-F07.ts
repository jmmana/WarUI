import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A09-F07',
'Endonym locale switcher',
'Each language is listed in its own name.',
{ attributes: [['sync-document-locale', true]],
setup: ({ bar }) => {
bar.locales = ['en', 'es', 'fr', 'de', 'ja', 'ar'];
},
code: 'bar.locales = [\'en\', \'es\', \'fr\', \'de\', \'ja\', \'ar\'];' },
);
