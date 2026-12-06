import {
  exportDiagnosticsJson,
  type InvariantViolation,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeople,
  createPeopleGrid,
  mountGridDemo,
  peopleColumns,
  type Person,
} from './_demo/index.js';

const source = `const api = createGrid({ rows, columns, devMode: true });
api.on('diagnostics:invariantViolation', (v) => console.warn(v.code, v.columnId, v.pluginId));
api.getStageTimings();   // [{ stage: 'rowModel', count, totalMs, lastMs, maxMs }]
api.getDiagnostics();    // timings, frame timings, violations, wargrid:* marks
api.setDevMode(false);   // zero overhead, marks cleared`;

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
    const api = createPeopleGrid(0, {
      rows: createPeople(200_000),
      devMode: values.dev === true,
      columns: peopleColumns.map((column) =>
        column.id === 'age' && values.mutating === true
          ? {
              id: 'age',
              header: 'Age',
              width: 92,
              sortable: true,
              valueGetter: (row: Person) => {
                row.age += 0;
                (row as Person & { touched?: number }).touched = Date.now();
                return row.age;
              },
            }
          : column,
      ),
    });
    // Listen before the demo draws its first rows: the mutating getter runs then.
    const violations = new Set<string>();
    let status: HTMLOutputElement | undefined;
    api.on('diagnostics:invariantViolation', (v: InvariantViolation) => {
      violations.add(
        `Invariant violation ${v.code}${v.columnId ? ` in column ${v.columnId}` : ''}`,
      );
      if (status) status.value = [...violations].join('; ');
    });
    const demo = mountGridDemo(target, { grid: api });
    status = demo.output(
      'Diagnostics status',
      [...violations].join('; '),
      'Diagnostics',
    );
    const timings = demo.code('Stage timings');
    const exported = demo.code('Exported diagnostics');
    const show = () => {
      const t = api.getStageTimings();
      timings.textContent = t.length
        ? t.map((s) => `${s.stage}: ${s.count} run(s)`).join('\n')
        : values.dev === true
          ? 'No timings yet'
          : 'Dev mode is off';
    };
    // Header clicks run the same row model, so they feed the timings too.
    api.subscribe((state) => state.version, show);
    show();
    demo.button('Apply heavy filter', () => {
      api.setSort([{ columnId: 'age', direction: 'desc' }]);
      api.getVisibleRows();
      show();
    });
    demo.button('Export diagnostics JSON', () => {
      exported.textContent = exportDiagnosticsJson(api.getDiagnostics());
    });
  },
} satisfies Example;
