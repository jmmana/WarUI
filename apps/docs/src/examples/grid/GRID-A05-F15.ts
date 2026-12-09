import { createMigrationRegistry } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { astFromGrid } from './_demo/query-state.js';

const source = `const registry = createMigrationRegistry(3, 1);
registry.registerMigration({ from: 1, to: 2, migrate: (a) => ({ ast: a }) });
const result = registry.migrateQuery(oldAst);`;

export default {
  featureId: 'GRID-A05-F15',
  title: 'AST version migrations',
  description:
    'Chained pure migrations upgrade old ASTs one version at a time.',
  expectedBehavior:
    'Migrating v1 runs v1 to v2 and v2 to v3; a missing step yields MIGRATION_MISSING and no result.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createMigrationRegistry',
      description: 'Creates an isolated registry with a current version.',
    },
    {
      kind: 'Function',
      name: 'migrateQuery',
      description: 'Runs the chain and returns a MigrationReport.',
    },
    {
      kind: 'Function',
      name: 'registerMigration',
      description: 'Registers one pure step.',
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
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    let missing = false;
    const log = demo.log('Migration log');
    const result = demo.output('Migration result', '', 'Migration');
    const run = (from: number) => {
      const registry = createMigrationRegistry(3, 1);
      registry.registerMigration({
        from: 1,
        to: 2,
        migrate: (a) => ({ ast: { ...a, renamed: true } }),
      });
      if (!missing)
        registry.registerMigration({
          from: 2,
          to: 3,
          migrate: (a) => ({ ast: { ...a, nulls: 'last' } }),
        });
      const r = registry.migrateQuery({ ...astFromGrid(grid), v: from });
      if (!r.ok) {
        result.value = r.code;
        return;
      }
      result.value = `v${from} to v3`;
      for (const s of r.report.steps) log.add(`v${s.from} to v${s.to}`);
    };
    demo.toggle('Remove the v2 to v3 step', false, (on) => {
      missing = on;
    });
    demo.button('Migrate v1 sample', () => run(1));
    demo.button('Migrate v2 sample', () => run(2));
  },
} satisfies Example;
