import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { stateHash } from '../../lib/grid-hash.js';

const source = `const api = createGrid({ rows, columns, commandLog: true });
api.setSelection(['two']);
api.flush();
const saved = JSON.stringify(api.getCommandLog());
freshGrid.replay(JSON.parse(saved));`;
const rows = [
  { id: 'one', name: 'Pencil', price: 2 },
  { id: 'two', name: 'Notebook', price: 5 },
  { id: 'three', name: 'Pen', price: 3 },
];

export default {
  featureId: 'GRID-A01-F13',
  title: 'Local command log and replay',
  description:
    'Capture committed grid changes in a bounded JSON log and replay them into a fresh instance.',
  expectedBehavior:
    'Replay restores the same state when the full sequence is retained. The oldest batches are evicted as the log reaches its limit.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getCommandLog',
      description:
        'Copies versioned, serializable batches without making a network request.',
    },
    {
      kind: 'Method',
      name: 'replay',
      description:
        'Applies recorded commands in sequence, preserving commit boundaries.',
    },
    {
      kind: 'Method',
      name: 'setCommandLogLimit',
      description: 'Keeps the most recent batches within the chosen limit.',
    },
    {
      kind: 'Method',
      name: 'clearCommandLog',
      description: 'Removes the recorded batches without changing grid state.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const newGrid = (commandLog = false) =>
      createGrid({
        rows,
        columns: [
          { id: 'price', field: 'price' },
          { id: 'name', field: 'name' },
        ],
        getRowId: (row) => row.id,
        batching: 'sync',
        commandLog,
      });
    const api = newGrid(true);
    const limit = doc.createElement('input');
    limit.type = 'number';
    limit.min = '1';
    limit.value = '10';
    api.setCommandLogLimit(10);
    const label = doc.createElement('label');
    label.append('Maximum log batches ', limit);
    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Recorded batches');
    const json = doc.createElement('pre');
    json.setAttribute('aria-label', 'Exported JSON');
    json.tabIndex = 0;
    const state = doc.createElement('p');
    const replayState = doc.createElement('output');
    replayState.setAttribute('aria-label', 'Replay result');
    const refresh = () => {
      log.replaceChildren(
        ...api.getCommandLog().map((batch) => {
          const row = doc.createElement('li');
          row.textContent = `Batch ${batch.sequence}: ${batch.commands.map((command) => command.type).join(', ')}`;
          return row;
        }),
      );
      state.textContent = `Visible rows: ${api
        .getVisibleRows()
        .map((row) => row.name)
        .join(', ')}`;
    };
    limit.addEventListener('change', () => {
      if (!limit.validity.valid || !Number.isSafeInteger(limit.valueAsNumber))
        return;
      api.setCommandLogLimit(limit.valueAsNumber);
      refresh();
    });
    api.on('batch:committed', refresh);
    let ascending = true;
    target.append(
      label,
      action(doc, 'Sort by price', () => {
        api.setSort([
          { columnId: 'price', direction: ascending ? 'asc' : 'desc' },
        ]);
        ascending = !ascending;
      }),
      action(doc, 'Toggle pen filter', () =>
        api.setPipeline(
          api.getState().query.pipeline.filterText
            ? {}
            : { filterText: { columnId: 'name', text: 'pen' } },
        ),
      ),
      action(doc, 'Select Notebook', () => api.setSelection(['two'])),
      action(doc, 'Export log JSON', () => {
        json.textContent = JSON.stringify(api.getCommandLog(), null, 2);
      }),
      action(doc, 'Replay into a new instance', () => {
        const next = newGrid();
        next.replay(api.getCommandLog());
        const hash = stateHash(next.getState());
        const matches = hash === stateHash(api.getState());
        replayState.value = `${matches ? 'Matching state hash' : 'State differs'}: ${hash}. Replayed rows: ${next
          .getVisibleRows()
          .map((row) => row.name)
          .join(', ')}`;
        next.dispose();
      }),
      state,
      log,
      json,
      replayState,
    );
    refresh();
  },
} satisfies Example;
