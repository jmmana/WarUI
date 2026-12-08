import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A10-F01',
'Plain JavaScript API',
'Set properties and listen to events.',
{ setup: ({ bar, log, button }) => {
button('Set title', () => { bar.pageTitle = 'Set from code'; });
button('getState()', () => log(JSON.stringify(bar.getState())));
},
code: 'button(\'Set title\', () => { bar.pageTitle = \'Set from code\'; });\nbutton(\'getState()\', () => log(JSON.stringify(bar.getState())));' },
);
