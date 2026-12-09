import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A08-F06',
'State attributes for styling',
'Open items carry aria-expanded for styling and tests.',
{ attributes: [['current-href', '/a']],
setup: ({ bar, log }) => {
bar.items = [{ id: 'a', label: 'Current', href: '/a' }, { id: 'f', label: 'File', children: [{ id: 'n', label: 'New' }] }];
bar.addEventListener('war-menu-change', () => setTimeout(() => log(`expanded=${bar.shadowRoot?.querySelector('[data-top="f"]')?.getAttribute('aria-expanded')}`)));
},
code: 'bar.items = [{ id: \'a\', label: \'Current\', href: \'/a\' }, { id: \'f\', label: \'File\', children: [{ id: \'n\', label: \'New\' }] }];\nbar.addEventListener(\'war-menu-change\', () => setTimeout(() => log(`expanded=${bar.shadowRoot?.querySelector(\'[data-top="f"]\')?.getAttribute(\'aria-expanded\')}`)));' },
);
