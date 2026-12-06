import type { GridBatching, GridApi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { stateHash } from '../../lib/grid-hash.js';
import { createPeopleGrid, mountGridDemo, type Person } from './_demo/index.js';

const source = `api.batch(() => {
  api.setPipeline({ filterText: { columnId: 'name', text: 'ar' } });
  api.setSort([{ columnId: 'age', direction: 'desc' }]);
});
api.flush();`;

export default {
  featureId: 'GRID-A01-F12',
  title: 'Deterministic update batching',
  description:
    'Compare automatic microtask batching, explicit batches, and synchronous commits.',
  expectedBehavior:
    'One batch yields one render and one commit announcement. Replaying its commands reproduces the state hash.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'batch',
      description:
        'Combines synchronous nested changes and rolls back on failure.',
    },
    {
      kind: 'Method',
      name: 'flush',
      description: 'Commits queued changes outside an active explicit batch.',
    },
    {
      kind: 'Event',
      name: 'batch:committed',
      description:
        'Reports the version, mode and number of changed operations after other events.',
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
    let mode: 'microtask' | 'explicit' | 'sync' = 'microtask';
    const newGrid = () =>
      createPeopleGrid(40, {
        commandLog: { maxBatches: 5000 },
        batching: (mode === 'microtask'
          ? 'microtask'
          : 'sync') satisfies GridBatching,
      });
    let grid: GridApi<Person> = newGrid();
    const demo = mountGridDemo(target, { grid });
    const status = demo.output('Commit meter', '', 'Commits');
    const replay = demo.output('Replay hash result', '', 'Replay');
    const log = demo.log('Recent commits', 'Commits');
    let renders = 0;
    let commits = 0;
    const bind = () => {
      log.clear();
      renders = commits = 0;
      status.value = '0 commits, 0 renders';
      grid.subscribe(
        (state) => state.version,
        () => {
          renders++;
        },
      );
      grid.on('batch:committed', (info) => {
        commits++;
        status.value = `${commits} commits, ${renders} renders`;
        log.add(`Version ${info.version}: ${info.operations} operations`);
        while (log.size > 8) log.element.firstElementChild?.remove();
      });
    };
    const run = (work: () => void) => {
      replay.value = '';
      if (mode === 'explicit') grid.batch(work);
      else work();
    };
    demo.select(
      'Batch mode',
      [
        ['microtask', 'Auto microtask'],
        ['explicit', 'Explicit batch'],
        ['sync', 'Synchronous'],
      ],
      (value) => {
        mode = value as typeof mode;
        grid.dispose();
        grid = newGrid();
        demo.setGrid(grid);
        bind();
      },
    );
    demo.button('Apply filter, sort and page', () =>
      run(() => {
        const filterText = { columnId: 'name', text: 'ar' };
        grid.setPipeline({ filterText });
        grid.setSort([{ columnId: 'age', direction: 'desc' }]);
        grid.setPipeline({ filterText, pageSize: 5 });
      }),
    );
    demo.button('Run 1,000 random updates', () =>
      run(() => {
        let seed = 24;
        for (let index = 0; index < 1000; index++) {
          seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
          grid.setColumnWidth('name', 100 + (seed % 200));
        }
      }),
    );
    demo.button('Replay last sequence', () => {
      grid.flush();
      const next = newGrid();
      next.replay(grid.getCommandLog());
      const current = stateHash(grid.getState());
      const repeated = stateHash(next.getState());
      replay.value =
        current === repeated
          ? `Matching state hash: ${current}`
          : 'State hash mismatch';
      next.dispose();
    });
    bind();
  },
} satisfies Example;
