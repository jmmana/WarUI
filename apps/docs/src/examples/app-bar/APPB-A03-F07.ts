import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A03-F07',
'Theme and locale toggles',
'Switch theme and language from the bar.',
{ attributes: [['show-theme-toggle', true]],
setup: ({ bar }) => {
bar.locales = ['en', 'es', 'ar'];
},
code: 'bar.locales = [\'en\', \'es\', \'ar\'];' },
);
