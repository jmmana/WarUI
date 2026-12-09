import { createStateMigrations } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoBridges,
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const m = createStateMigrations({ currentVersion: 3, columnRenameMap: { old: "new" } });
m.registerStateMigration({ from: 0, to: 1, migrate });
const result = m.migrateState(saved, { dryRun: true });`;

export default {
  featureId: 'GRID-A21-F20',
  title: 'Schema migrations between state versions',
  description:
    'Pure ascending migrations upgrade old state; a missing step fails atomically; renames apply across slices.',
  expectedBehavior:
    'A dry run shows the trace without applying. Removing a step shows an explanatory error and nothing changes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createStateMigrations',
      description:
        'Registry with migrateState, dry run, rename map and onStateMigrated.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const grid = createStateGrid();
    const demo = mountGridDemo(target, { grid });
    const holder: FilterModelHolder = { model: {}, quick: '' };
    const kitBridges = createDemoBridges();
    void kitBridges;
    const kit = createDemoKit(grid, holder, { bridges: kitBridges.bridges });
    void kit;
    let missing = false;
    const result = demo.output('Migration result', '', 'Migration');
    const trace = demo.code('Trace');
    const run = () => {
      const m = createStateMigrations({
        currentVersion: 3,
        columnRenameMap: { fullName: 'name' },
      });
      m.registerStateMigration({ from: 0, to: 1, migrate: (s) => s });
      m.registerStateMigration({ from: 1, to: 2, migrate: (s) => s });
      if (!missing)
        m.registerStateMigration({ from: 2, to: 3, migrate: (s) => s });
      const r = m.migrateState(
        { sort: [{ colId: 'fullName', direction: 'asc' }] },
        { dryRun: true },
      );
      result.value = r.ok ? 'Migrated (dry run)' : r.error;
      trace.textContent = JSON.stringify(r.trace, null, 1);
    };
    demo.toggle('Remove the v2 to v3 step', false, (on) => {
      missing = on;
      run();
    });
    demo.button('Run dry migration', run);
    run();
  },
} satisfies Example;
