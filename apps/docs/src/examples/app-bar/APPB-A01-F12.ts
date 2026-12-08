import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A01-F12',
'Scroll padding synchronisation',
'The document keeps anchored content below the bar.',
{ attributes: [['sync-scroll-padding', true]],
setup: ({ bar, doc, log, button }) => {
button('Read padding', () => log(`scroll-padding-top: ${doc.documentElement.style.scrollPaddingTop}`));
button('Turn off', () => { bar.syncScrollPadding = false; log(`now: "${doc.documentElement.style.scrollPaddingTop}"`); });
},
code: 'button(\'Read padding\', () => log(`scroll-padding-top: ${doc.documentElement.style.scrollPaddingTop}`));\nbutton(\'Turn off\', () => { bar.syncScrollPadding = false; log(`now: "${doc.documentElement.style.scrollPaddingTop}"`); });' },
);
