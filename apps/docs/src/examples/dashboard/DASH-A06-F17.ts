import { migrateLayout, type LayoutDocument, type Migration } from '@warlockcode/warui-core';
import { dashboardExample, lines, sel, toggle } from '../../lib/dashboard-demo.js';

const steps: Migration[] = [
  { from: 1, up: (d) => ({ ...d, panels: d.panels.map((p) => ({ ...p, h: p.h + 1 })) }) },
  { from: 2, up: (d) => ({ ...d, panels: d.panels.map((p) => ({ ...p, w: p.w * 2 })) }) },
  { from: 3, up: (d) => ({ ...d, meta: { migrated: true } }) },
];

export default dashboardExample({
  featureId: 'DASH-A06-F17',
  title: 'Migration hooks chain',
  description: 'Migrations run in ascending order, each on a deep copy, and the result is validated.',
  expectedBehavior: 'A missing step reports the gap. The original document is never mutated and can be backed up. migrateLayout needs no component, so it runs on a server.',
  controls: [sel('from', 'Start version', ['1', '2', '3']), toggle('gap', 'Remove step 2 (gap)'), toggle('backup', 'Back up original', true)],
  api: [{ kind: 'Function', name: 'migrateLayout', type: '(doc, migrations, options) => result', description: 'Runs the chain.' }, { kind: 'Event', name: 'migrationFailed', type: '{ missingFrom }', description: 'A step is missing.' }],
  code: `const r = migrateLayout(stored, [v1to2, v2to3], { target: 4, backupOriginal: true });`,
  render(target, v, doc) {
    const src: LayoutDocument = { version: Number(v.from), panels: [{ id: 'a', x: 0, y: 0, w: 3, h: 1 }] };
    const chain = v.gap ? steps.filter((s) => s.from !== 2) : steps;
    const r = migrateLayout(src, chain, { target: 4, backupOriginal: Boolean(v.backup) });
    target.append(lines(doc, 'Result', [r.error ? `migrationFailed: ${JSON.stringify(r.error)}` : `Migrated to v${r.document.version}: ${JSON.stringify(r.document.panels[0])}`, `Original untouched: ${JSON.stringify(src.panels[0])}`, `Backup stored: ${r.backup ? 'yes' : 'no'}`]));
  },
});
