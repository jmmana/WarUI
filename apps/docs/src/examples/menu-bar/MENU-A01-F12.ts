import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A01-F12',
'Menu as links',
'Top items are real links.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'a', label: 'This page', href: '#here' }, { id: 'b', label: 'GitHub', href: 'https://github.com/jmmana/WarUI', target: '_blank' }];
},
code: 'bar.items = [{ id: \'a\', label: \'This page\', href: \'#here\' }, { id: \'b\', label: \'GitHub\', href: \'https://github.com/jmmana/WarUI\', target: \'_blank\' }];' },
);
