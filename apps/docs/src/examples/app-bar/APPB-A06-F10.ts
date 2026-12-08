import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A06-F10',
'Cleanup and restoration',
'Removing the bar restores the document.',
{ attributes: [['sync-scroll-padding', true]],
setup: ({ bar, doc, log, button }) => {
button('destroy()', () => { log(`before "${doc.documentElement.style.scrollPaddingTop}"`); bar.destroy(); log(`after "${doc.documentElement.style.scrollPaddingTop}"`); });
},
code: 'button(\'destroy()\', () => { log(`before "${doc.documentElement.style.scrollPaddingTop}"`); bar.destroy(); log(`after "${doc.documentElement.style.scrollPaddingTop}"`); });' },
);
