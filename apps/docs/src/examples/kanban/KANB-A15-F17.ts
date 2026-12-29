import {
  createLog,
  createWorkBoard,
  workSources,
} from '../../lib/kanban-demo.js';
import { createSearchAdapter } from '../../lib/kanban-search-adapter.js';
import type { Example } from '../../lib/examples.js';

export default {
  featureId: 'KANB-A15-F17',
  title: 'Cancellation and stale answers',
  description:
    'A newer load of a column aborts the older one, and a late answer is dropped. Saves are never aborted.',
  expectedBehavior:
    'Five quick queries leave the board showing the last one. Abort all ends the loads without an error.',
  status: 'experimental',
  controls: [
    {
      name: 'deaf',
      label: 'Adapter ignores abort',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'abortPending()',
      type: '() => void',
      description: 'Gives up loads, not saves.',
    },
    {
      kind: 'Property',
      name: 'onRequestAborted',
      type: '({ columnId, requestKey, query }) => void',
      description: 'A load was given up.',
    },
  ],
  sources: workSources('board.abortPending();'),
  render(target, values) {
    let log: (line: string) => void = () => {};
    const bar = document.createElement('div');
    target.append(bar);
    const board = createWorkBoard(target, {
      columns: [],
      cards: [],
      queryMode: 'server',
      query: {},
      onRequestAborted: ({ requestKey }) => log(`Given up ${requestKey}`),
      dataAdapter: createSearchAdapter(
        (line) => log(line),
        () => 100 + Math.random() * 1900,
        Boolean(values.deaf),
      ),
    });
    const addButton = (label: string, run: () => void): void => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', run);
      bar.append(button);
    };
    addButton('Fire 5 rapid queries', () => {
      for (const search of ['a', 'e', 'i', 'o', '']) board.query = { search };
    });
    addButton('Abort all', () => board.abortPending());
    log = createLog(target);
  },
} satisfies Example;
