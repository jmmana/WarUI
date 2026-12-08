import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A06-F06',
'Window and workspace menus',
'Entries follow the list of open documents.',
{ setup: ({ bar, button }) => {

const open = ['notes.md'];
const build = () => { bar.items = [{ id: 'window', label: 'Window', children: open.map((name) => ({ id: name, label: name })) }]; };
build();
button('Open document', () => { open.push(`draft-${open.length}.md`); build(); });
},
code: 'const open = [\'notes.md\'];\nconst build = () => { bar.items = [{ id: \'window\', label: \'Window\', children: open.map((name) => ({ id: name, label: name })) }]; };\nbuild();\nbutton(\'Open document\', () => { open.push(`draft-${open.length}.md`); build(); });' },
);
