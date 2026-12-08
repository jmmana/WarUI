import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A07-F01',
'Role and accessible name',
'The bar is a named menubar.',
{ attributes: [['label', 'Editor commands']],
setup: ({ bar, log, button }) => {

button('Inspect', () => {
  const list = bar.shadowRoot!.querySelector('[role="menubar"]');
  log(`${list?.getAttribute('role')}: ${list?.getAttribute('aria-label')}`);
});
},
code: 'button(\'Inspect\', () => {\n  const list = bar.shadowRoot!.querySelector(\'[role="menubar"]\');\n  log(`${list?.getAttribute(\'role\')}: ${list?.getAttribute(\'aria-label\')}`);\n});' },
);
