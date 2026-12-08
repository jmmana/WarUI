import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A06-F03',
'Menu definition as data',
'Export to JSON and load another definition.',
{ setup: ({ bar, log, button }) => {

button('toJson()', () => log(bar.toJson().slice(0, 120)));
button('fromJson()', () => log(`loaded ${bar.fromJson('[{"id":"a","label":"From JSON"}]')}`));
},
code: 'button(\'toJson()\', () => log(bar.toJson().slice(0, 120)));\nbutton(\'fromJson()\', () => log(`loaded ${bar.fromJson(\'[{"id":"a","label":"From JSON"}]\')}`));' },
);
