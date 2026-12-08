import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A07-F11',
'Touch and magnification',
'Large targets and larger text; extra menus move into More.',
{ setup: ({ bar }) => {
bar.style.setProperty('--war-menu-bar-item-height', '44px');
bar.style.setProperty('--war-menu-bar-font-scale', '1.5');
},
code: 'bar.style.setProperty(\'--war-menu-bar-item-height\', \'44px\');\nbar.style.setProperty(\'--war-menu-bar-font-scale\', \'1.5\');' },
);
