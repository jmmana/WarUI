import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F03',
  'Locale-aware badge formatting',
  'The number follows the locale.',
  {
    setup: ({ menu, area, button }) => {
      menu.itemTemplate = (item) =>
        `${item.label}: ${menu.format.number(Number(item.badge))}`;
      menu.items = [{ id: 'n', label: 'Notifications', badge: '1234567' }];
      for (const lang of ['en-US', 'de-DE'])
        button(lang, () => {
          menu.lang = lang;
          void menu.openForElement(area);
        });
    },
    code: "menu.template = undefined;\nmenu.itemTemplate = (item) => `${item.label}: ${menu.format.number(Number(item.badge))}`;\nmenu.items = [{ id: 'n', label: 'Notifications', badge: '1234567' }];\nfor (const lang of ['en-US', 'de-DE']) button(lang, () => { menu.lang = lang; void menu.openForElement(area); });",
  },
);
