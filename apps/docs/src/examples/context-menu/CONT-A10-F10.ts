import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A10-F10',
  'Data-grid row context menu pattern',
  'One menu serves every row of the table.',
  {
    attributes: [['targets', '.cont-row']],
    setup: ({ menu, stage, log, el }) => {
      const table = el('table');
      for (const name of ['Ada', 'Grace', 'Linus']) {
        const row = el('tr', '', {
          class: 'cont-row',
          'data-context': '',
          'data-name': name,
        });
        row.append(el('td', name), el('td', 'right click'));
        table.append(row);
      }
      stage.append(table);
      menu.addEventListener('war-select', (e) =>
        log(
          `${(e as CustomEvent<{ id: string }>).detail.id} ${(menu.contextData as { name: string }).name}`,
        ),
      );
    },
    code: "const table = el('table');\nfor (const name of ['Ada', 'Grace', 'Linus']) {\n  const row = el('tr', '', { class: 'cont-row', 'data-context': '', 'data-name': name });\n  row.append(el('td', name), el('td', 'right click'));\n  table.append(row);\n}\nstage.append(table);\nmenu.addEventListener('war-select', (e) => log(`${(e as CustomEvent<{ id: string }>).detail.id} ${(menu.contextData as { name: string }).name}`));",
  },
);
