import { createGrid, type GridApi } from '@warlockcode/warui-core';
import {
  createPeople,
  peopleColumns,
  type Person,
} from '../examples/grid/_demo/people.js';
import type { GridWorkerCommand, GridWorkerResponse } from './grid-demo.js';

let grid: GridApi<Person> | undefined;
function reply(response: GridWorkerResponse): void {
  self.postMessage(response);
}

self.addEventListener('message', (event: MessageEvent<GridWorkerCommand>) => {
  const command = event.data;
  if (command.type === 'create') {
    grid = createGrid<Person>({
      rows: createPeople(command.count),
      columns: peopleColumns,
      getRowId: (row) => String(row.id),
    });
    reply({
      type: 'rows',
      count: grid.getRowCount(),
      rows: grid.getVisibleRows(),
    });
  } else if (grid) {
    grid.dispose();
    try {
      grid.getRowCount();
    } catch (error) {
      reply({
        type: 'disposed',
        message: error instanceof Error ? error.name : 'Grid disposed',
      });
    }
    grid = undefined;
  }
});
