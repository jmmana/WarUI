import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A07-F01',
  'WAI-ARIA menu roles and states',
  'Inspect roles and states.',
  {
    attributes: [['close-on-select', 'false']],
    setup: ({ menu, area, log, button }) => {
      menu.items = [
        { id: 'a', label: 'Wrap', type: 'checkbox', checked: true },
        { id: 'b', label: 'Print', disabled: true },
      ];
      button('Inspect', () => {
        void menu.openForElement(area).then(() => {
          for (const node of menu.shadowRoot!.querySelectorAll(
            '[role^="menu"]',
          ))
            log(
              `${node.getAttribute('role')} checked=${node.getAttribute('aria-checked')} disabled=${node.getAttribute('aria-disabled')}`,
            );
        });
      });
    },
    code: "menu.items = [{ id: 'a', label: 'Wrap', type: 'checkbox', checked: true }, { id: 'b', label: 'Print', disabled: true }];\nbutton('Inspect', () => {\n  void menu.openForElement(area).then(() => {\n    for (const node of menu.shadowRoot!.querySelectorAll('[role^=\"menu\"]'))\n      log(`${node.getAttribute('role')} checked=${node.getAttribute('aria-checked')} disabled=${node.getAttribute('aria-disabled')}`);\n  });\n});",
  },
);
