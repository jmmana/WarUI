import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A05-F06',
'Bottom bar for mobile',
'Below the width the bar sits at the bottom of the screen.',
{ setup: ({ bar, button }) => {
button('Move to bottom', () => { bar.bottomBelow = 100000; });
button('Back to top', () => { bar.bottomBelow = 0; });
},
code: 'button(\'Move to bottom\', () => { bar.bottomBelow = 100000; });\nbutton(\'Back to top\', () => { bar.bottomBelow = 0; });' },
);
