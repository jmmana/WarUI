import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A10-F08',
'Typed API and events',
'The command detail is typed.',
{ setup: ({ bar, log }) => {

bar.addEventListener('war-command', (event) => {
  const { id } = (event as CustomEvent<{ id: string }>).detail;
  log(`id is a ${typeof id}: ${id}`);
});
},
code: 'bar.addEventListener(\'war-command\', (event) => {\n  const { id } = (event as CustomEvent<{ id: string }>).detail;\n  log(`id is a ${typeof id}: ${id}`);\n});' },
);
