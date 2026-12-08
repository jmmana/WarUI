import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F07',
  'CJK and Arabic line height',
  'Tall scripts are not clipped.',
  {
    setup: ({ menu }) => {
      menu.items = [
        { id: 'a', label: 'إعدادات الصَّفحة' },
        { id: 'j', label: '設定を開く' },
        { id: 't', label: 'ผู้ใช้ที่นี่' },
      ];
      menu.style.setProperty('--war-context-item-min-height', '2.75rem');
    },
    code: "menu.items = [{ id: 'a', label: 'إعدادات الصَّفحة' }, { id: 'j', label: '設定を開く' }, { id: 't', label: 'ผู้ใช้ที่นี่' }];\nmenu.style.setProperty('--war-context-item-min-height', '2.75rem');",
  },
);
