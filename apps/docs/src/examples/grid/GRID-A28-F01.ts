import {
  createBenchRunner,
  scenarioRegistry,
  type BenchIterationResult,
  type ColumnDef,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface BenchRow {
  iteration: number;
  ms: string;
  status: string;
  notes: string;
}

const columns: ColumnDef<BenchRow>[] = [
  { id: 'iteration', header: 'Iteration', field: 'iteration' },
  { id: 'ms', header: 'Time (ms)', field: 'ms' },
  { id: 'status', header: 'Status', field: 'status' },
  { id: 'notes', header: 'Notes', field: 'notes' },
];

const source = `const runner = createBenchRunner({
  onIterationComplete: (row) => append(row),
  onRunComplete: (result) => show(result.summary),
});
await runner.run('standard-10k-x-20', { iterations: 10 });
runner.abort(); // stops after the current iteration`;

export default {
  featureId: 'GRID-A28-F01',
  title: 'Benchmark lab runner shell',
  description:
    'Runs the Standard 10K x 20 initial-render scenario in a fresh container per iteration and streams raw timings.',
  expectedBehavior:
    'Run disables configuration, mounts and destroys a grid per iteration and adds one row each. Abort stops after the current iteration and marks the run incomplete.',
  controls: [
    {
      name: 'scenario',
      label: 'Scenario',
      type: 'select',
      default: 'standard-10k-x-20',
      options: [{ value: 'standard-10k-x-20', label: 'Standard 10K x 20' }],
    },
    { name: 'rawLog', label: 'Show raw log', type: 'checkbox', default: true },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createBenchRunner',
      description: 'Creates a runner for one scenario at a time.',
    },
    {
      kind: 'Method',
      name: 'runner.run',
      description: 'Runs N isolated iterations and resolves with the result.',
    },
    {
      kind: 'Method',
      name: 'runner.abort',
      description: 'Stops after the current iteration; the run is incomplete.',
    },
    {
      kind: 'Property',
      name: 'onIterationComplete',
      description: 'Called with each iteration row as it arrives.',
    },
    {
      kind: 'Property',
      name: 'onRunComplete',
      description: 'Called once with the run result.',
    },
    {
      kind: 'Property',
      name: 'onRunError',
      description: 'Called when the run itself fails.',
    },
    {
      kind: 'Property',
      name: 'scenarioRegistry',
      description: 'Registry of available scenarios.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const demo = mountGridDemo<BenchRow>(target, {
      label: 'Benchmark results',
      data: [],
      columns,
      gridOptions: { getRowId: (row: BenchRow) => String(row.iteration) },
      hideStatus: true,
    });
    const rows: BenchRow[] = [];
    const toRow = (r: BenchIterationResult): BenchRow => ({
      iteration: r.index + 1,
      ms: r.durationMs.toFixed(1),
      status: r.status === 'ok' ? 'OK' : 'Error',
      notes: [r.error, r.tabHidden ? 'tab hidden' : '']
        .filter(Boolean)
        .join(', '),
    });

    demo.stat('WarGrid version');
    const status = demo.output('Run status', 'Idle', 'Run');
    const summary = demo.output('Run summary', '', 'Run');
    const log = demo.log('Raw log', 'Raw log');
    if (!values.rawLog) {
      const box = log.element.closest('.wgd-box') as HTMLElement | null;
      if (box) box.style.display = 'none';
    }

    let lastAnnounce = 0;
    let total = 10;
    const runner = createBenchRunner({
      onIterationComplete(r) {
        rows.push(toRow(r));
        demo.grid.setRows([...rows]);
        demo.refresh();
        log.add(
          `Iteration ${r.index + 1}: ${r.durationMs.toFixed(1)} ms, ${r.status}${r.tabHidden ? ', tab hidden' : ''}`,
        );
        const t = Date.now();
        if (t - lastAnnounce >= 1000) {
          lastAnnounce = t;
          status.value = `Running: ${r.index + 1} of ${total} iterations`;
        }
      },
    });

    const iterations = demo.input(
      'Iterations',
      { type: 'number', min: '5', max: '50', value: '10' },
      () => undefined,
    );
    const run = demo.button(
      'Run',
      () => {
        total = Math.min(
          50,
          Math.max(5, Math.round(Number(iterations.value)) || 10),
        );
        iterations.value = String(total);
        rows.length = 0;
        demo.grid.setRows([]);
        demo.refresh();
        log.clear();
        summary.value = '';
        status.value = `Running: 0 of ${total} iterations`;
        lastAnnounce = Date.now();
        run.disabled = true;
        iterations.disabled = true;
        abort.disabled = false;
        runner
          .run(String(values.scenario), { iterations: total })
          .then((result) => {
            if (result.status === 'complete') {
              status.value = `Complete: ${result.iterations.length} iterations`;
              const s = result.summary;
              summary.value = s
                ? `Median ${s.medianMs.toFixed(1)} ms, mean ${s.meanMs.toFixed(1)} ms, min ${s.minMs.toFixed(1)} ms, max ${s.maxMs.toFixed(1)} ms`
                : 'No successful iterations';
            } else if (result.status === 'incomplete') {
              status.value = `Incomplete: stopped after ${result.iterations.length} of ${total} iterations`;
              summary.value = 'Incomplete run, excluded from statistics';
            } else {
              status.value = `Error: ${result.error ?? 'run failed'}`;
            }
          })
          .catch((error: unknown) => {
            status.value = `Error: ${error instanceof Error ? error.message : String(error)}`;
          })
          .finally(() => {
            run.disabled = false;
            iterations.disabled = false;
            abort.disabled = true;
          });
      },
      { primary: true },
    );
    const abort = demo.button('Abort', () => runner.abort());
    abort.disabled = true;
    const version = target.querySelector('.wgd-status .wgd-value');
    if (version) version.textContent = runner.version;
    void scenarioRegistry;

    return () => {
      runner.abort();
      demo.destroy();
    };
  },
} satisfies Example;
