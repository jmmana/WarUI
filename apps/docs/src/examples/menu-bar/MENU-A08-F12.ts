import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A08-F12',
'Token export',
'List the tokens in use.',
{ setup: ({ bar, log, button }) => {
bar.style.setProperty('--war-menu-bar-gap', '1rem');
button('exportTokens()', () => log(Object.entries(bar.exportTokens()).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n')));
},
code: 'bar.style.setProperty(\'--war-menu-bar-gap\', \'1rem\');\nbutton(\'exportTokens()\', () => log(Object.entries(bar.exportTokens()).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(\'\\n\')));' },
);
