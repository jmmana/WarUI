import { createKanban, kanbanSources } from '../../lib/kanban-demo.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A01-F01',
  title: 'Render a board from column definitions',
  description:
    'Group cards by column key and update column definitions at runtime.',
  expectedBehavior:
    'The board begins with three columns and 4, 2 and 3 cards. Add or remove a column to change the layout. Reset restores the original board.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'columns',
      type: 'readonly KanbanColumn[]',
      description: 'Ordered column definitions with id and title.',
    },
    {
      kind: 'Property',
      name: 'cards',
      type: 'readonly KanbanCard[]',
      description:
        'Cards assigned by the columnKeyField property, which defaults to columnId.',
    },
    {
      kind: 'Method',
      name: 'refresh()',
      description: 'Requests a render after an in-place data update.',
    },
    {
      kind: 'Event',
      name: 'war-board-ready',
      description: 'Fires once after the first render of a board instance.',
    },
  ],
  sources: {
    ...kanbanSources('board.columnKeyField = "columnId";'),
    react: `import { WarKanban } from '@warlockcode/warui-react';
<WarKanban columns={columns} cards={cards} columnKeyField="columnId" />`,
    angular: `import { WarKanban } from '@warlockcode/warui-angular';
<war-kanban-angular [columns]="columns" [cards]="cards" columnKeyField="columnId" />`,
    vue: `import { WarKanban } from '@warlockcode/warui-vue';
<WarKanban :columns="columns" :cards="cards" column-key-field="columnId" />`,
    blazor: `@using WarUI.Blazor.Generated
<WarKanban Columns="columns" Cards="cards" ColumnKeyField="columnId" />
@* columns and cards are JsonElement values *@`,
  },
  render(target) {
    const controls = target.ownerDocument.createElement('div');
    const count = target.ownerDocument.createElement('output');
    count.setAttribute('aria-label', 'Column count');
    target.append(controls);
    const board = createKanban(target);
    const initial = board.columns;
    let next = 1;
    function setColumns(columns: typeof initial) {
      board.columns = columns;
      count.textContent = String(columns.length);
    }
    const actions = [
      [
        'Add column',
        () => {
          const id = next++;
          setColumns([
            ...board.columns,
            { id: `custom-${id}`, title: `Column ${id}` },
          ]);
        },
      ],
      ['Remove last column', () => setColumns(board.columns.slice(0, -1))],
      [
        'Reset demo data',
        () => {
          next = 1;
          setColumns(initial);
        },
      ],
    ] as const;
    for (const [label, run] of actions) {
      const button = target.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', run);
      controls.append(button);
    }
    controls.append(count);
    setColumns(initial);
  },
} satisfies Example;
