import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A01-F09',
  'Multiple triggers for one menu',
  'Every file shares one menu.',
  {
    attributes: [['targets', '.cont-file']],
    setup: ({ menu, stage, log, el }) => {
      for (const name of ['report.pdf', 'photo.png', 'notes.txt'])
        stage.append(
          el('button', name, {
            type: 'button',
            class: 'cont-file',
            'data-context': '',
            'data-name': name,
          }),
        );
      menu.addEventListener('war-select', () =>
        log(`for ${(menu.contextData as { name?: string }).name}`),
      );
    },
    code: "for (const name of ['report.pdf', 'photo.png', 'notes.txt'])\n  stage.append(el('button', name, { type: 'button', class: 'cont-file', 'data-context': '', 'data-name': name }));\nmenu.addEventListener('war-select', () => log(`for ${(menu.contextData as { name?: string }).name}`));",
  },
);
