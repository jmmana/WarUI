import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A11-F07',
'Error boundaries and recovery',
'Bad data shows an error; good data recovers.',
{ setup: ({ bar, button }) => {
button('Load bad JSON', () => void bar.fromJson('{oops'));
button('Recover', () => void bar.fromJson('[{"id":"ok","label":"Recovered"}]'));
},
code: 'button(\'Load bad JSON\', () => void bar.fromJson(\'{oops\'));\nbutton(\'Recover\', () => void bar.fromJson(\'[{"id":"ok","label":"Recovered"}]\'));' },
);
