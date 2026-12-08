import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A08-F09',
'Typography',
'Scale and size the text.',
{ setup: ({ bar }) => {
bar.style.setProperty('--war-menu-bar-font-size', '1.1rem');
bar.style.setProperty('--war-menu-bar-font-scale', '1.15');
},
code: 'bar.style.setProperty(\'--war-menu-bar-font-size\', \'1.1rem\');\nbar.style.setProperty(\'--war-menu-bar-font-scale\', \'1.15\');' },
);
