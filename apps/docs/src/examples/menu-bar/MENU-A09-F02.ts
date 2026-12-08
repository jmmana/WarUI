import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A09-F02',
'Translatable strings',
'Built-in texts follow the language and can be overridden.',
{ attributes: [['max-visible', '2']],
setup: ({ bar, button }) => {
button('Español', () => { bar.lang = 'es'; });
button('Override', () => { bar.messages = { menuBarMore: 'Everything else' }; });
},
code: 'button(\'Español\', () => { bar.lang = \'es\'; });\nbutton(\'Override\', () => { bar.messages = { menuBarMore: \'Everything else\' }; });' },
);
