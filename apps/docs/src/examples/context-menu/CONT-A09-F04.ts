import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F04',
  'Non-Latin numerals',
  'Choose a numbering system.',
  {
    setup: ({ menu, area, button }) => {
      menu.itemTemplate = (item) =>
        `${item.label}: ${menu.format.number(Number(item.badge))}`;
      menu.items = [{ id: 'n', label: 'Notifications', badge: '1234567' }];
      for (const value of ['arab', 'deva', 'thai'] as const)
        button(value, () => {
          menu.numberingSystem = value;
          void menu.openForElement(area);
        });
    },
    code: "menu.template = undefined;\nmenu.itemTemplate = (item) => `${item.label}: ${menu.format.number(Number(item.badge))}`;\nmenu.items = [{ id: 'n', label: 'Notifications', badge: '1234567' }];\nfor (const value of ['arab', 'deva', 'thai'] as const) button(value, () => { menu.numberingSystem = value; void menu.openForElement(area); });",
  },
);
