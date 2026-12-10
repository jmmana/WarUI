import type { Example } from '../../lib/examples.js';
import { createMigrator, type DockLayout } from '@warlockcode/warui-core';
import { lab } from '../../lib/dock-demo.js';

const source =
  "import { createMigrator, type DockLayout } from '@warlockcode/warui-core';\n\n// input: the JSON shown in the editor\nfunction run(input: unknown) {\n  const layout = input as DockLayout;\n  const migrator = createMigrator({\n    0: (l, ctx) => {\n      ctx.renamePane('a', 'explorer');\n      ctx.log('renamed a to explorer');\n      return l;\n    },\n  });\n  migrator.registerMigration(1, (_l, ctx) => {\n    ctx.removePane('b');\n    ctx.log('removed b');\n  });\n  return migrator.migrateLayout({ ...layout, schemaVersion: 0 }, 2);\n}\n";

const initial: unknown = {
  root: {
    type: 'split',
    id: 'root',
    orientation: 'horizontal',
    sizes: [0.3, 0.7],
    children: [
      {
        type: 'tabs',
        id: 'left',
        activePaneId: 'a',
        panes: [
          {
            id: 'a',
            kind: 'tool',
            title: 'Explorer',
          },
          {
            id: 'b',
            kind: 'tool',
            title: 'Search',
          },
        ],
      },
      {
        type: 'documentArea',
        id: 'center',
        activePaneId: 'd1',
        panes: [
          {
            id: 'd1',
            kind: 'document',
            title: 'main.ts',
          },
        ],
      },
    ],
  },
};

function run(input: unknown): unknown {
  const layout = input as DockLayout;
  const migrator = createMigrator({
    0: (l, ctx) => {
      ctx.renamePane('a', 'explorer');
      ctx.log('renamed a to explorer');
      return l;
    },
  });
  migrator.registerMigration(1, (_l, ctx) => {
    ctx.removePane('b');
    ctx.log('removed b');
  });
  return migrator.migrateLayout({ ...layout, schemaVersion: 0 }, 2);
}

export default {
  featureId: 'DOCK-A01-F17',
  title: 'Migration Hooks Between Versions',
  description:
    'Old snapshots are upgraded step by step with registered migrations that can rename panes, remove panes and replace content keys.',
  expectedBehavior:
    'Run migrates a version 0 snapshot to version 2: pane a becomes explorer, pane b is removed, and the log records the steps.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createMigrator',
      type: '(migrations?) => Migrator',
      description: 'Holds migrations by from-version.',
    },
    {
      kind: 'Method',
      name: 'registerMigration',
      type: '(fromVersion, fn) => void',
      description: 'Adds a migration step.',
    },
    {
      kind: 'Method',
      name: 'migrateLayout',
      type: '(snapshot, targetVersion) => DockMigrationResult',
      description: 'Runs the chain; throws when a step is missing.',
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
    lab(target, { input: initial, run });
  },
} satisfies Example;
