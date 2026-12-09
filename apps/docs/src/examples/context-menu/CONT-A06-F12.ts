import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A06-F12',
  'Undo-friendly action pattern',
  'After Archive the menu offers to undo it.',
  {
    setup: ({ menu, stage, el }) => {
      const state = el('p', 'Inbox');
      stage.prepend(state);
      menu.items = [
        {
          id: 'archive',
          label: 'Archive',
          action: () => {
            state.textContent = 'Archived';
          },
          undo: () => {
            state.textContent = 'Inbox';
          },
        },
      ];
    },
    code: "const state = el('p', 'Inbox');\nstage.prepend(state);\nmenu.items = [{ id: 'archive', label: 'Archive', action: () => { state.textContent = 'Archived'; }, undo: () => { state.textContent = 'Inbox'; } }];",
  },
);
