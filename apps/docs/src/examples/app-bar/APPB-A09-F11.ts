import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A09-F11',
'Localised keycap labels',
'Key names can be translated.',
{ attributes: [['show-command-trigger', true]],
setup: ({ bar, button }) => {
button('Strg', () => { bar.commandKeyNames = { mod: 'Strg' }; });
button('⌘', () => { bar.commandKeyNames = { mod: '⌘' }; });
},
code: 'button(\'Strg\', () => { bar.commandKeyNames = { mod: \'Strg\' }; });\nbutton(\'⌘\', () => { bar.commandKeyNames = { mod: \'⌘\' }; });' },
);
