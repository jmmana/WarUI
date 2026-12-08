import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F06',
  'Runtime language and direction changes',
  'Check state survives the change.',
  {
    attributes: [['close-on-select', 'false']],
    setup: ({ menu, area, button }) => {
      menu.items = [
        { id: 'g', label: 'Grid', type: 'checkbox', checked: true },
      ];
      for (const [lang, dir] of [
        ['en', 'ltr'],
        ['ar', 'rtl'],
      ] as const)
        button(lang, () => {
          menu.lang = lang;
          menu.setAttribute('dir', dir);
          void menu.openForElement(area);
        });
    },
    code: "menu.items = [{ id: 'g', label: 'Grid', type: 'checkbox', checked: true }];\nfor (const [lang, dir] of [['en', 'ltr'], ['ar', 'rtl']] as const) button(lang, () => { menu.lang = lang; menu.setAttribute('dir', dir); void menu.openForElement(area); });",
  },
);
