import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F05',
  'Blazor component',
  'Items bind from a model and callbacks return to C# without manual interop.',
  {
    attributes: [],
    setup: ({ menu, area, stage, el, button, log }) => {
      const out = el('output', 'Model.LastCommand = (none)');
      stage.append(out);
      menu.items = [
        {
          id: 'open',
          label: 'Open',
          action: () => (out.textContent = 'Model.LastCommand = open'),
        },
        {
          id: 'rename',
          label: 'Rename',
          action: () => (out.textContent = 'Model.LastCommand = rename'),
        },
      ];
      button(
        'open and choose Rename',
        () =>
          void menu.openAt(100, 200).then(() => menu.activateItem('rename')),
      );
    },
    code: "menu.items = model.items.map((i) => ({ ...i, action: () => dotNetRef.invokeMethodAsync('OnAction', i.id) }));",
  },
);
