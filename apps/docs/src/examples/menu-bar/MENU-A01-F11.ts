import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A01-F11',
'Current page marking',
'The branch that contains the current page is marked.',
{ attributes: [['current-href', '/docs/start']],
setup: ({ bar }) => {
bar.items = [{ id: 'home', label: 'Home', href: '/home' }, { id: 'docs', label: 'Docs', children: [{ id: 's', label: 'Start', href: '/docs/start' }] }];
bar.addEventListener('war-navigate', (e) => { e.preventDefault(); bar.currentHref = (e as CustomEvent<{ href: string }>).detail.href; });
},
code: 'bar.items = [{ id: \'home\', label: \'Home\', href: \'/home\' }, { id: \'docs\', label: \'Docs\', children: [{ id: \'s\', label: \'Start\', href: \'/docs/start\' }] }];\nbar.addEventListener(\'war-navigate\', (e) => { e.preventDefault(); bar.currentHref = (e as CustomEvent<{ href: string }>).detail.href; });' },
);
