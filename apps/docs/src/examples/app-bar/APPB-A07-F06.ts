import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
'APPB-A07-F06',
'Polite announcements',
'Search and selection changes are spoken.',
{ attributes: [['show-search', true], ['expandable-search', true]],
setup: ({ bar, log, button }) => {

const read = () => setTimeout(() => log(`live: ${bar.shadowRoot?.querySelector('[part="live"]')?.textContent}`), 100);
button('Select 2', () => { bar.selectionMode = true; bar.selectedCount = 2; read(); });
button('Leave', () => { bar.selectionMode = false; });
},
code: 'const read = () => setTimeout(() => log(`live: ${bar.shadowRoot?.querySelector(\'[part="live"]\')?.textContent}`), 100);\nbutton(\'Select 2\', () => { bar.selectionMode = true; bar.selectedCount = 2; read(); });\nbutton(\'Leave\', () => { bar.selectionMode = false; });' },
);
