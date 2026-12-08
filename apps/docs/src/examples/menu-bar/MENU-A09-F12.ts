import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
'MENU-A09-F12',
'Vertical and complex scripts',
'Tall scripts are not clipped.',
{ setup: ({ bar }) => {
bar.items = [{ id: 'a', label: 'ผู้ใช้ที่นี่' }, { id: 'b', label: '設定' }, { id: 'c', label: 'إعدادات' }];
bar.style.setProperty('--war-menu-bar-item-height', '2.75rem');
},
code: 'bar.items = [{ id: \'a\', label: \'ผู้ใช้ที่นี่\' }, { id: \'b\', label: \'設定\' }, { id: \'c\', label: \'إعدادات\' }];\nbar.style.setProperty(\'--war-menu-bar-item-height\', \'2.75rem\');' },
);
