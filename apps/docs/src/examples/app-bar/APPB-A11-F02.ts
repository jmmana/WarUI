import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A11-F02',
'Lazy interiors',
'Menu and drawer contents are created only when opened.',
{ attributes: [['menu-button', 'always']],
setup: ({ bar, log, button }) => {

button('Count drawer nodes', () => log(`drawer in DOM: ${!!bar.shadowRoot?.querySelector('dialog')}`));
},
code: 'button(\'Count drawer nodes\', () => log(`drawer in DOM: ${!!bar.shadowRoot?.querySelector(\'dialog\')}`));' },
);
