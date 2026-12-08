import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A11-F08',
'Empty, loading and invalid states',
'Each state has its content.',
{ setup: ({ bar, button }) => {
button('Empty', () => { bar.loading = false; bar.error = ''; bar.items = []; });
button('Loading', () => { bar.error = ''; bar.loading = true; });
button('Invalid', () => { bar.loading = false; void bar.fromJson('42'); });
},
code: 'button(\'Empty\', () => { bar.loading = false; bar.error = \'\'; bar.items = []; });\nbutton(\'Loading\', () => { bar.error = \'\'; bar.loading = true; });\nbutton(\'Invalid\', () => { bar.loading = false; void bar.fromJson(\'42\'); });' },
);
