import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A06-F12',
'Testing and debugging helpers',
'getState() reports the bar.',
{ attributes: [['test-id', 'app-menu']],
setup: ({ bar, log, button }) => {
button('getState()', () => log(JSON.stringify(bar.getState())));
},
code: 'button(\'getState()\', () => log(JSON.stringify(bar.getState())));' },
);
