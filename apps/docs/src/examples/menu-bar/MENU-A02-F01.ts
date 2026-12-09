import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A02-F01',
'Click and hover opening',
'Hover mode opens without a click; after one is open neighbours switch.',
{ setup: ({ bar, log, button }) => {
button('Hover mode', () => { bar.openOn = 'hover'; log('openOn hover'); });
button('Click mode', () => { bar.openOn = 'click'; log('openOn click'); });
},
code: 'button(\'Hover mode\', () => { bar.openOn = \'hover\'; log(\'openOn hover\'); });\nbutton(\'Click mode\', () => { bar.openOn = \'click\'; log(\'openOn click\'); });' },
);
