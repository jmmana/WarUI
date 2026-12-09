import { warMenuBarExample } from '../../lib/menu-bar-example.js';

export default warMenuBarExample(
  'MENU-A06-F05',
  'Undo and redo commands',
  'Labels and disabled state follow the history.',
  {
    setup: ({ bar }) => {
      const done: number[] = [];
      const build = () => {
        bar.items = [
          {
            id: 'edit',
            label: 'Edit',
            children: [
              { id: 'add', label: 'Add step' },
              {
                id: 'undo',
                label: done.length
                  ? `Undo step ${done.length}`
                  : 'Nothing to undo',
                disabled: !done.length,
              },
            ],
          },
        ];
      };
      build();
      bar.addEventListener('war-command', (e) => {
        const { id } = (e as CustomEvent<{ id: string }>).detail;
        if (id === 'add') done.push(1);
        else done.pop();
        build();
      });
    },
    code: "const done: number[] = [];\nconst build = () => { bar.items = [{ id: 'edit', label: 'Edit', children: [{ id: 'add', label: 'Add step' }, { id: 'undo', label: done.length ? `Undo step ${done.length}` : 'Nothing to undo', disabled: !done.length }] }]; };\nbuild();\nbar.addEventListener('war-command', (e) => {\n  const { id } = (e as CustomEvent<{ id: string }>).detail;\n  if (id === 'add') done.push(1); else done.pop();\n  build();\n});",
  },
);
