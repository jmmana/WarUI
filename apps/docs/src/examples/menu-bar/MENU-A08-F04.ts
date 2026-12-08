import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A08-F04',
'Density and size scales',
'Combine density with font scale.',
{ setup: ({ bar, button }) => {
button('compact', () => { bar.density = 'compact'; bar.style.setProperty('--war-menu-bar-font-scale', '0.9'); });
button('spacious', () => { bar.density = 'spacious'; bar.style.setProperty('--war-menu-bar-font-scale', '1.2'); });
},
code: 'button(\'compact\', () => { bar.density = \'compact\'; bar.style.setProperty(\'--war-menu-bar-font-scale\', \'0.9\'); });\nbutton(\'spacious\', () => { bar.density = \'spacious\'; bar.style.setProperty(\'--war-menu-bar-font-scale\', \'1.2\'); });' },
);
