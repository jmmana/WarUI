import { defineWarGrid, type WarGridElement } from '@warlockcode/warui-core';

interface Task {
  id: number;
  title: string;
  notes: string;
  owner: string;
  state: string;
  done: boolean;
  hours: number;
  due: string;
}

export function mount(target: HTMLElement) {
  defineWarGrid();
  const grid = document.createElement('war-grid') as WarGridElement<Task>;
  grid.label = 'Tasks';
  grid.gridOptions = { getRowId: (row) => row.id };
  const editable = true;
  grid.columns = [
    { id: 'title', field: 'title', header: 'Task', width: 150, editable },
    {
      id: 'notes',
      field: 'notes',
      header: 'Notes',
      width: 170,
      editable,
      editor: 'textarea',
    },
    {
      id: 'owner',
      field: 'owner',
      header: 'Owner',
      width: 100,
      group: 'Assignment',
      editable,
    },
    {
      id: 'state',
      field: 'state',
      header: 'State',
      width: 120,
      group: 'Assignment',
      editable,
      editor: 'select',
      editorOptions: ['Open', 'Doing', 'Done'],
    },
    {
      id: 'done',
      field: 'done',
      header: 'Done',
      width: 80,
      group: 'Planning',
      editable,
      editor: 'checkbox',
    },
    {
      id: 'hours',
      field: 'hours',
      header: 'Hours',
      width: 90,
      group: 'Planning',
      editable,
      editor: 'number',
    },
    {
      id: 'due',
      field: 'due',
      header: 'Due',
      width: 140,
      group: 'Planning',
      editable,
      editor: 'date',
    },
  ];
  grid.rowData = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    title: `Task ${i + 1}`,
    notes: 'Call the supplier',
    owner: ['Ana', 'Ben', 'Cleo'][i % 3]!,
    state: ['Open', 'Doing', 'Done'][i % 3]!,
    done: i % 3 === 2,
    hours: 1 + (i % 8),
    due: `2027-01-${String(1 + i).padStart(2, '0')}`,
  }));
  target.append(grid);
}
