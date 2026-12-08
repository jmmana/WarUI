import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A06-F01',
  'Contextual item sets',
  'Files and folders get different menus.',
  {
    attributes: [['targets', '.cont-item']],
    setup: ({ menu, stage, el }) => {
      menu.contextItems = (context) =>
        (context as { kind?: string }).kind === 'folder'
          ? [
              { id: 'open', label: 'Open folder' },
              { id: 'paste', label: 'Paste into' },
            ]
          : [
              { id: 'preview', label: 'Preview' },
              { id: 'download', label: 'Download' },
            ];
      for (const [name, kind] of [
        ['Photos', 'folder'],
        ['a.pdf', 'file'],
      ] as const)
        stage.append(
          el('button', name, {
            type: 'button',
            class: 'cont-item',
            'data-context': '',
            'data-kind': kind,
          }),
        );
    },
    code: "menu.contextItems = (context) => (context as { kind?: string }).kind === 'folder'\n  ? [{ id: 'open', label: 'Open folder' }, { id: 'paste', label: 'Paste into' }]\n  : [{ id: 'preview', label: 'Preview' }, { id: 'download', label: 'Download' }];\nfor (const [name, kind] of [['Photos', 'folder'], ['a.pdf', 'file']] as const)\n  stage.append(el('button', name, { type: 'button', class: 'cont-item', 'data-context': '', 'data-kind': kind }));",
  },
);
