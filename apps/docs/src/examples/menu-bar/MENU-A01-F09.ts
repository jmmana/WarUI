import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A01-F09',
'Brand and utility slots',
'Controls before and after the menu.',
{ setup: ({ bar, el }) => {
bar.append(el('strong', 'Acme', { slot: 'start' }), el('button', 'Sign in', { slot: 'end', type: 'button' }));
},
code: 'bar.append(el(\'strong\', \'Acme\', { slot: \'start\' }), el(\'button\', \'Sign in\', { slot: \'end\', type: \'button\' }));' },
);
