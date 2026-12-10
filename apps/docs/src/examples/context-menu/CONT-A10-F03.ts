import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F03',
  'Angular standalone component',
  'Outputs and form values follow the menu with or without zones.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      const out = el('output', 'output (select): none');
      stage.append(out);
      menu.addEventListener('war-select', (event) => {
        out.textContent = `output (select): ${(event as CustomEvent<{ id: string }>).detail.id}`;
      });
      button(
        'open and choose Paste',
        () => void menu.openAt(100, 200).then(() => menu.activateItem('paste')),
      );
    },
    code: "menu.addEventListener('war-select', (e) => this.select.emit(e.detail.id)); // @Output() select",
  },
);
