import type { Example } from '../../lib/examples.js';
import { stateHash } from '../../lib/grid-hash.js';
import {
  createPeopleGrid,
  mountGridDemo,
  peopleColumns,
} from './_demo/index.js';

const source = `const api = createGrid({ rows, columns, commandLog: true });
api.setSelection(['1']);
api.flush();
const saved = JSON.stringify(api.getCommandLog());
freshGrid.replay(JSON.parse(saved));`;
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
    const columns = [peopleColumns[2], peopleColumns[1]];
    const newGrid = (commandLog = false) =>
      createPeopleGrid(30, { columns, commandLog });
    const api = newGrid(true);
    const demo = mountGridDemo(target, { grid: api });
    api.setCommandLogLimit(10);
    const limit = demo.input(
      'Maximum log batches',
      { type: 'number', min: '1', value: '10' },
      () => undefined,
    );
    const log = doc.createElement('ol');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Recorded batches');
    log.className = 'wgd-log';
    log.tabIndex = 0;
    demo.box('Recorded batches').append(log);
    const json = demo.code('Exported JSON');
    json.setAttribute('aria-label', 'Exported JSON');
    const state = doc.createElement('p');
    demo.box('Visible rows').append(state);
    const replayState = demo.output('Replay result', '', 'Replay');
    const refresh = () => {
      log.replaceChildren(
        ...api.getCommandLog().map((batch) => {
          const row = doc.createElement('li');
          row.textContent = `Batch ${batch.sequence}: ${batch.commands.map((command) => command.type).join(', ')}`;
          return row;
        }),
      );
      const rows = api.getVisibleRows();
      state.textContent = `Visible rows: ${rows.length} (first: ${rows
        .slice(0, 3)
        .map((row) => row.name)
        .join(', ')})`;
    };
    limit.addEventListener('change', () => {
      if (!limit.validity.valid || !Number.isSafeInteger(limit.valueAsNumber))
        return;
      api.setCommandLogLimit(limit.valueAsNumber);
      refresh();
    });
    api.on('batch:committed', refresh);
    let ascending = true;
    demo.button('Sort by age', () => {
      api.setSort([{ columnId: 'age', direction: ascending ? 'asc' : 'desc' }]);
      ascending = !ascending;
    });
    demo.button('Toggle ar filter', () =>
      api.setPipeline(
        api.getState().query.pipeline.filterText
          ? {}
          : { filterText: { columnId: 'name', text: 'ar' } },
      ),
    );
    demo.button('Select first row', () => api.setSelection(['1']));
    demo.button('Export log JSON', () => {
      json.textContent = JSON.stringify(api.getCommandLog(), null, 2);
    });
    demo.button('Replay into a new instance', () => {
      const next = newGrid();
      next.replay(api.getCommandLog());
      const hash = stateHash(next.getState());
      const matches = hash === stateHash(api.getState());
      replayState.value = `${matches ? 'Matching state hash' : 'State differs'}: ${hash}. Replayed rows: ${next.getRowCount()}`;
      next.dispose();
    });
    refresh();
  },
} satisfies Example;
