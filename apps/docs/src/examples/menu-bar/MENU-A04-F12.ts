import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A04-F12',
'Event order and cancellation',
'Edit is vetoed; other menus log their events.',
{ setup: ({ bar, log }) => {

bar.addEventListener('war-before-menu-open', (event) => {
  const { id } = (event as CustomEvent<{ id: string }>).detail;
  log(`before-menu-open ${id}`);
  if (id === 'edit') event.preventDefault();
});
},
code: 'bar.addEventListener(\'war-before-menu-open\', (event) => {\n  const { id } = (event as CustomEvent<{ id: string }>).detail;\n  log(`before-menu-open ${id}`);\n  if (id === \'edit\') event.preventDefault();\n});' },
);
