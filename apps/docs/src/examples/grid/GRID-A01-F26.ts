import {
  createGrid,
  exportDiagnosticsJson,
  type InvariantViolation,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const api = createGrid({ rows, columns, devMode: true });
api.on('diagnostics:invariantViolation', (v) => console.warn(v.code, v.columnId, v.pluginId));
api.getStageTimings();   // [{ stage: 'rowModel', count, totalMs, lastMs, maxMs }]
api.getDiagnostics();    // timings, frame timings, violations, wargrid:* marks
api.setDevMode(false);   // zero overhead, marks cleared`;

interface Row {
  id: number;
  name: string;
  qty: number;
}

export default {
  featureId: 'GRID-A01-F26',
  title: 'Local dev diagnostics and invariant checks',
  description:
    'Opt-in dev mode records stage timings and invariant violations. Everything stays local; no network request is made.',
  expectedBehavior:
    'With dev mode on, stage timings appear after the heavy filter. A mutating valueGetter produces an invariant violation naming the column. The exported JSON is shown on the page and never sent anywhere.',
  controls: [
    { name: 'dev', label: 'Dev mode', type: 'checkbox', default: false },
    {
      name: 'mutating',
      label: 'Inject a mutating valueGetter',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'devMode',
      description: 'Enables invariant checks and local timings.',
    },
    {
      kind: 'Method',
      name: 'getDiagnostics',
      description: 'Returns timings, violations and marks.',
    },
    {
      kind: 'Method',
      name: 'getStageTimings',
      description: 'Returns per-stage timings.',
    },
    {
      kind: 'Event',
      name: 'diagnostics:invariantViolation',
      description: 'Fires for each violated invariant.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const rows: Row[] = Array.from({ length: 200_000 }, (_, i) => ({
      id: i,
      name: `Item ${(i * 7919) % 200_000}`,
      qty: i % 97,
    }));
    const api = createGrid<Row>({
      batching: 'sync',
      rows,
      getRowId: (row) => String(row.id),
      devMode: values.dev === true,
      columns: [
        { id: 'name', field: 'name', sortable: true },
        values.mutating === true
          ? {
              id: 'qty',
              sortable: true,
              valueGetter: (row: Row) => {
                row.qty += 0;
                (row as Row & { touched?: number }).touched = Date.now();
                return row.qty;
              },
            }
          : { id: 'qty', field: 'qty', sortable: true },
      ],
    });
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const timings = doc.createElement('pre');
    timings.tabIndex = 0;
    timings.setAttribute('aria-label', 'Stage timings');
    const exported = doc.createElement('pre');
    exported.tabIndex = 0;
    exported.setAttribute('aria-label', 'Exported diagnostics');
    const show = () => {
      const t = api.getStageTimings();
      timings.textContent = t.length
        ? t.map((s) => `${s.stage}: ${s.count} run(s)`).join('\n')
        : values.dev === true
          ? 'No timings yet'
          : 'Dev mode is off';
    };
    api.on('diagnostics:invariantViolation', (v: InvariantViolation) => {
      status.textContent = `Invariant violation ${v.code}${
        v.columnId ? ` in column ${v.columnId}` : ''
      }`;
    });
    show();
    target.append(
      action(doc, 'Apply heavy filter', () => {
        api.setSort([{ columnId: 'qty', direction: 'desc' }]);
        api.getVisibleRows();
        show();
      }),
      action(doc, 'Export diagnostics JSON', () => {
        exported.textContent = exportDiagnosticsJson(api.getDiagnostics());
      }),
      status,
      timings,
      exported,
    );
  },
} satisfies Example;
