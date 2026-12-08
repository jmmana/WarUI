import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A01-F06',
'Disabled and hidden items',
'One item is disabled with a reason and one is hidden.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'a', label: 'Open' }, { id: 'b', label: 'Share', disabled: true, disabledReason: 'Save first' }, { id: 'c', label: 'Secret', hidden: true }];
},
code: 'bar.items = [{ id: \'a\', label: \'Open\' }, { id: \'b\', label: \'Share\', disabled: true, disabledReason: \'Save first\' }, { id: \'c\', label: \'Secret\', hidden: true }];' },
);
