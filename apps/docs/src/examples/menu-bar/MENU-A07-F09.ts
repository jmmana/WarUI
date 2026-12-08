import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A07-F09',
'High contrast and forced colours',
'System colours keep states visible.',
{ attributes: [['theme', 'high-contrast'], ['current-href', '/a']],
setup: ({ bar }) => {
bar.items = [{ id: 'a', label: 'Current', href: '/a' }, { id: 'b', label: 'Disabled', disabled: true }];
},
code: 'bar.items = [{ id: \'a\', label: \'Current\', href: \'/a\' }, { id: \'b\', label: \'Disabled\', disabled: true }];' },
);
