import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A08-F09',
'Floating pill geometry',
'A detached rounded bar.',
{ setup: ({ bar, button }) => {
bar.style.setProperty('--war-appbar-floating-margin', '1rem');
bar.style.setProperty('--war-appbar-floating-radius', '999px');
button('Float', () => { bar.position = 'floating'; });
button('Dock', () => { bar.position = 'static'; });
},
code: 'bar.style.setProperty(\'--war-appbar-floating-margin\', \'1rem\');\nbar.style.setProperty(\'--war-appbar-floating-radius\', \'999px\');\nbutton(\'Float\', () => { bar.position = \'floating\'; });\nbutton(\'Dock\', () => { bar.position = \'static\'; });' },
);
