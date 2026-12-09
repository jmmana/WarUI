import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A05-F11',
  'Lazy-loaded submenu content',
  'The submenu loads on first open.',
  {
    setup: ({ menu }) => {
      menu.items = [
        {
          id: 'more',
          label: 'Recent files',
          load: () =>
            new Promise((done) =>
              setTimeout(() => done([{ id: 'f1', label: 'draft.md' }]), 800),
            ),
        },
      ];
    },
    code: "menu.items = [{ id: 'more', label: 'Recent files', load: () => new Promise((done) => setTimeout(() => done([{ id: 'f1', label: 'draft.md' }]), 800)) }];",
  },
);
