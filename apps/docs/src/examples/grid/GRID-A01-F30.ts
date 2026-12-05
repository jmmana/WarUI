import {
  createColumnarEngine,
  EngineError,
  type ColumnarEngine,
  type ColumnarEngineOptions,
  type EngineCapabilities,
  type QueryResult,
  type WasmBuild,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `// columnar-engine.worker.ts
import { startColumnarWorker } from '@warlockcode/warui-core';
startColumnarWorker(self);

// main thread
const engine = createColumnarEngine({
  wasmBuild: 'auto',                 // 'wasm64' | 'wasm32' | 'js'
  maxMemoryBytes: 16 * 1024 ** 3,    // configurable ceiling (wasm32 caps at 4 GiB)
  createWorker: () => new Worker(new URL('./columnar-engine.worker.ts', import.meta.url), { type: 'module' }),
  onEngineError: (error) => console.warn(error.code, error.message),
});
console.log(engine.getEngineCapabilities()); // selected build, capacity, fallback reason
await engine.load({ amount: Float64Array.from(rows, (row) => row.amount ?? NaN) });
const query = engine.query({ op: 'sum', column: 'amount' });
// query.cancel() drops it: a cancelled or older result never replaces a newer one.
const { value, build } = await query.result;`;

const ROWS = 200_000;
/** Deterministic fixture: every 50th amount is null. */
const amountAt = (i: number) =>
  i % 50 === 0 ? null : Math.round(((i * 7919) % 1_000_003) - 500_000) / 100;

const bytes = (n: number) =>
  n >= 1024 ** 3
    ? `${(n / 1024 ** 3).toFixed(0)} GiB`
    : n >= 1024 ** 2
      ? `${(n / 1024 ** 2).toFixed(0)} MiB`
      : `${(n / 1024).toFixed(0)} KiB`;
const reasons: Record<string, string> = {
  'memory64-unsupported': 'Memory64 unsupported',
  'webassembly-unsupported': 'WebAssembly unsupported',
  'instantiate-failed': 'WebAssembly blocked',
  'allocation-failed': 'allocation refused',
};
const describe = (c: EngineCapabilities) =>
  `Requested build: ${c.requestedBuild}. Selected build: ${c.selectedBuild}${
    c.fallbackReason ? ` (fallback: ${reasons[c.fallbackReason]})` : ''
  }. Capacity: ${bytes(c.capacityBytes)}. Worker: ${c.worker ? 'yes' : 'no'}.`;

export default {
  featureId: 'GRID-A01-F30',
  title: 'Worker-based columnar WebAssembly engine',
  description:
    'An optional typed columnar engine runs aggregates in a Web Worker with a WebAssembly kernel (wasm32 or Memory64) or the TypeScript fallback, and keys every result by query generation.',
  expectedBehavior:
    'A sum over the same fixture yields the same result in both supported builds. A forced unsupported Memory64 configuration shows the selected fallback and its capacity. Cancelling a running query prevents its result from replacing a newer result.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createColumnarEngine',
      type: '(options?: ColumnarEngineOptions) => ColumnarEngine',
      description:
        'Creates the engine. createWorker runs queries in a worker; without it they run in the calling thread.',
    },
    {
      kind: 'Option',
      name: 'wasmBuild',
      type: "'auto' | 'wasm64' | 'wasm32' | 'js'",
      description:
        'Build request. auto picks Memory64 when the browser validates it, then wasm32, then the TypeScript kernel.',
    },
    {
      kind: 'Method',
      name: 'getEngineCapabilities()',
      type: '() => EngineCapabilities',
      description:
        'Detected support, selected build, capacity and the fallback reason.',
    },
    {
      kind: 'Option',
      name: 'onEngineError',
      type: '(error: EngineError) => void',
      description:
        'Allocation refusals, transfer errors, worker crashes and query errors.',
    },
    {
      kind: 'Function',
      name: 'startColumnarWorker',
      type: '(scope) => void',
      description: 'Starts the engine host inside a worker module.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  async render(target) {
    const doc = target.ownerDocument;
    const amount = Float64Array.from(
      { length: ROWS },
      (_, i) => amountAt(i) ?? Number.NaN,
    );
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    const caps = doc.createElement('p');
    const result = doc.createElement('p');
    const compare = doc.createElement('p');
    const sample = doc.createElement('table');
    const caption = sample.createCaption();
    caption.textContent = `Sample rows (${ROWS.toLocaleString('en')} in total)`;
    const head = sample.createTHead().insertRow();
    for (const text of ['Row', 'Amount']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = text;
      head.append(th);
    }
    const body = sample.createTBody();
    for (let i = 0; i < 5; i++) {
      const tr = body.insertRow();
      tr.insertCell().textContent = String(i + 1);
      tr.insertCell().textContent = String(amountAt(i) ?? '—');
    }

    const buildLabel = doc.createElement('label');
    buildLabel.textContent = 'Engine build ';
    const build = doc.createElement('select');
    for (const value of ['auto', 'wasm64', 'wasm32', 'js'])
      build.add(new Option(value, value));
    buildLabel.append(build);
    const simLabel = doc.createElement('label');
    const noMemory64 = doc.createElement('input');
    noMemory64.type = 'checkbox';
    simLabel.append(noMemory64, ' Simulate no Memory64 support');

    const make = (
      wasmBuild: WasmBuild,
      extra: Partial<ColumnarEngineOptions> = {},
    ): ColumnarEngine => {
      const options: ColumnarEngineOptions = {
        wasmBuild,
        simulate: { memory64: noMemory64.checked ? false : undefined },
        onEngineError: (error) => {
          if (error.code !== 'cancelled')
            status.textContent = `Engine error: ${error.code}. ${error.message}`;
        },
        ...extra,
      };
      try {
        return createColumnarEngine({
          ...options,
          createWorker: () =>
            new Worker(
              new URL('../../lib/columnar-engine.worker.ts', import.meta.url),
              { type: 'module' },
            ),
        });
      } catch {
        return createColumnarEngine(options);
      }
    };
    let engine = make('auto');
    let loaded: Promise<unknown> = Promise.resolve();
    const reset = () => {
      engine.dispose();
      engine = make(build.value as WasmBuild);
      caps.textContent = describe(engine.getEngineCapabilities());
      loaded = engine
        .load({ amount })
        .then(
          () => (caps.textContent = describe(engine.getEngineCapabilities())),
        );
    };
    build.addEventListener('change', reset);
    noMemory64.addEventListener('change', reset);
    const show = (r: QueryResult) =>
      `${r.op} = ${r.value} (${r.build}, query ${r.generation})`;
    const failed = (error: unknown) => {
      status.textContent = `Query failed: ${error instanceof EngineError ? error.code : String(error)}.`;
    };

    const controls = doc.createElement('div');
    controls.append(buildLabel, ' ', simLabel);
    const actions = doc.createElement('div');
    actions.append(
      action(doc, 'Sum amount', () => {
        status.textContent = 'Running sum…';
        void loaded
          .then(() => engine.query({ op: 'sum', column: 'amount' }).result)
          .then((r) => {
            result.textContent = `Result: ${show(r)}`;
            status.textContent = `Query ${r.generation} finished: sum = ${r.value} (${r.build}).`;
          }, failed);
      }),
      action(doc, 'Compare builds', () => {
        status.textContent = 'Comparing builds…';
        const first = make('wasm64');
        const pair: WasmBuild[] =
          first.getEngineCapabilities().selectedBuild === 'wasm64'
            ? ['wasm64', 'wasm32']
            : ['wasm32', 'js'];
        first.dispose();
        void Promise.all(
          pair.map(async (b) => {
            const e = make(b);
            try {
              await e.load({ amount: amount.slice() });
              return await e.query({ op: 'sum', column: 'amount' }).result;
            } finally {
              e.dispose();
            }
          }),
        ).then(([a, b]) => {
          if (!a || !b) return;
          const same = Object.is(a.value, b.value);
          compare.textContent = `${a.build}: ${a.value}; ${b.build}: ${b.value}. Same result in both builds: ${same ? 'yes' : 'no'}.`;
          status.textContent = `Comparison finished: ${same ? 'identical' : 'different'} sums.`;
        }, failed);
      }),
      action(doc, 'Run slow query, then cancel it', () => {
        const slowEngine = make(build.value as WasmBuild, { chunkSize: 2_000 });
        void slowEngine.load({ amount: amount.slice() }).then(async () => {
          const slow = slowEngine.query({ op: 'sum', column: 'amount' });
          const newer = slowEngine.query({ op: 'max', column: 'amount' });
          slow.cancel();
          const outcome = await slow.result.then(
            () => 'finished',
            (e: unknown) => (e instanceof EngineError ? e.code : 'failed'),
          );
          const latest = await newer.result;
          const shown = slowEngine.getLatestResult();
          status.textContent = `Query ${slow.generation} ${outcome === 'cancelled' ? 'was cancelled' : outcome}; the latest result is from query ${shown?.generation ?? '?'}.`;
          result.textContent = `Result: ${show(latest)}`;
          slowEngine.dispose();
        }, failed);
      }),
    );
    target.append(controls, caps, actions, status, result, compare, sample);
    caps.textContent = describe(engine.getEngineCapabilities());
    loaded = engine
      .load({ amount })
      .then(
        () => (caps.textContent = describe(engine.getEngineCapabilities())),
      );
    await loaded.catch(failed);
  },
} satisfies Example;
