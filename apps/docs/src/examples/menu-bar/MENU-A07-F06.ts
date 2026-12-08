import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A07-F06',
'Item-level semantics',
'Items report role, state and popup.',
{ setup: ({ bar, log, button }) => {

button('Inspect', () => {
  for (const node of bar.shadowRoot!.querySelectorAll('[data-top]'))
    log(`${node.getAttribute('role')} ${node.getAttribute('data-label')} popup=${node.getAttribute('aria-haspopup')} expanded=${node.getAttribute('aria-expanded')}`);
});
},
code: 'button(\'Inspect\', () => {\n  for (const node of bar.shadowRoot!.querySelectorAll(\'[data-top]\'))\n    log(`${node.getAttribute(\'role\')} ${node.getAttribute(\'data-label\')} popup=${node.getAttribute(\'aria-haspopup\')} expanded=${node.getAttribute(\'aria-expanded\')}`);\n});' },
);
