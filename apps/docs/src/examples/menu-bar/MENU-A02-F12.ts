import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A02-F12',
'Touch behaviour',
'44 px targets and tap to open.',
{ setup: ({ bar }) => {
bar.style.setProperty('--war-menu-bar-item-height', '44px');
bar.menuOptions = { density: 'spacious' };
},
code: 'bar.style.setProperty(\'--war-menu-bar-item-height\', \'44px\');\nbar.menuOptions = { density: \'spacious\' };' },
);
