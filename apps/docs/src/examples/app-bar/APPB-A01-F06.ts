import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A01-F06',
'Contained max width',
'The content is centred and limited.',
{ setup: ({ bar, button }) => {
bar.style.setProperty('--war-appbar-max-width', '30rem');
button('Full width', () => bar.style.removeProperty('--war-appbar-max-width'));
},
code: 'bar.style.setProperty(\'--war-appbar-max-width\', \'30rem\');\nbutton(\'Full width\', () => bar.style.removeProperty(\'--war-appbar-max-width\'));' },
);
