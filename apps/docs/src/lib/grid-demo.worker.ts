import {
  productGrid,
  type GridWorkerCommand,
  type GridWorkerResponse,
} from './grid-demo.js';

let grid: ReturnType<typeof productGrid> | undefined;
function reply(response: GridWorkerResponse): void {
  self.postMessage(response);
}

self.addEventListener('message', (event: MessageEvent<GridWorkerCommand>) => {
  const command = event.data;
  if (command.type === 'create') {
    grid = productGrid(command.count);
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
