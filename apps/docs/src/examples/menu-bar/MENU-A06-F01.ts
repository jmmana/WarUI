import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A06-F01',
'Router integration',
'Cancel war-navigate and change the view in place.',
{ attributes: [['current-href', '/home']],
setup: ({ bar }) => {
bar.items = [{ id: 'home', label: 'Home', href: '/home' }, { id: 'team', label: 'Team', href: '/team' }];
bar.addEventListener('war-navigate', (event) => {
  event.preventDefault();
  bar.currentHref = (event as CustomEvent<{ href: string }>).detail.href;
});
},
code: 'bar.items = [{ id: \'home\', label: \'Home\', href: \'/home\' }, { id: \'team\', label: \'Team\', href: \'/team\' }];\nbar.addEventListener(\'war-navigate\', (event) => {\n  event.preventDefault();\n  bar.currentHref = (event as CustomEvent<{ href: string }>).detail.href;\n});' },
);
