import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A09-F07',
'Plural-aware messages',
'The label changes form with the count.',
{ setup: ({ bar, button }) => {

let n = 0;
const build = () => { bar.items = [{ id: 'in', label: bar.format.plural(n, { one: '# message', other: '# messages' }) }]; };
build();
button('Receive', () => { n++; build(); });
},
code: 'let n = 0;\nconst build = () => { bar.items = [{ id: \'in\', label: bar.format.plural(n, { one: \'# message\', other: \'# messages\' }) }]; };\nbuild();\nbutton(\'Receive\', () => { n++; build(); });' },
);
