import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A04-F11',
'Key hints overlay',
'Hold Alt to show the access key hints.',
{ setup: ({ bar, doc, button }) => {

const down = (e: KeyboardEvent) => { if (e.key === 'Alt') bar.showAccessKeys = e.type === 'keydown'; };
doc.addEventListener('keydown', down);
doc.addEventListener('keyup', down);
button('Toggle hints', () => { bar.showAccessKeys = !bar.showAccessKeys; });
},
code: 'const down = (e: KeyboardEvent) => { if (e.key === \'Alt\') bar.showAccessKeys = e.type === \'keydown\'; };\ndoc.addEventListener(\'keydown\', down);\ndoc.addEventListener(\'keyup\', down);\nbutton(\'Toggle hints\', () => { bar.showAccessKeys = !bar.showAccessKeys; });' },
);
