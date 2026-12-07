import { describe, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { memoryBackend } from './column-store/backends.js';
import { openColumnStore } from './column-store/column-store.js';
import { createColumnarEngine } from './columnar-engine/columnar-engine.js';
import { createGrid } from './create-grid.js';

/**
 * Reproducible benchmark, opt-in: `WARUI_BENCH=1 pnpm --filter @warlockcode/warui-core exec vitest run src/grid/storage-bench.test.ts`.
 * It measures wall-clock time on THIS machine and writes the numbers to WARUI_BENCH_OUT (default: bench-result.json).
 * Nothing here is a claim: copy only the file the run produced.
 */
const enabled = process.env.WARUI_BENCH === '1';
(enabled ? describe : describe.skip)('A01-F29/F30 benchmark (aggregateColumn through createGrid)', () => {
  it('measures 100k and 1M rows for the TypeScript path and each engine build', async () => {
    const results: Record<string, unknown>[] = [];
    for (const rows of [100_000, 1_000_000]) {
      const store = await openColumnStore({
        name: `bench-${rows}`, backend: memoryBackend(),
        columns: [{ id: 'id', type: 'i32' }, { id: 'amount', type: 'f64' }],
        pageRows: 10_000, maxResidentBytes: 512 * 1024 * 1024,
      });
      for (let at = 0; at < rows; at += 50_000)
        store.append(Array.from({ length: Math.min(50_000, rows - at) }, (_, i) => ({ id: at + i, amount: ((at + i) * 37) % 1000 })));
      await store.commit();
      const cols = [{ id: 'id', field: 'id' }, { id: 'amount', field: 'amount' }];
      const variants: { name: string; engine?: ReturnType<typeof createColumnarEngine> }[] = [
        { name: 'typescript-no-engine' },
        { name: 'engine-js', engine: createColumnarEngine({ wasmBuild: 'js' }) },
        { name: 'engine-wasm32', engine: createColumnarEngine({ wasmBuild: 'wasm32' }) },
        { name: 'engine-wasm64', engine: createColumnarEngine({ wasmBuild: 'wasm64' }) },
      ];
      for (const v of variants) {
        const api = createGrid<Record<string, unknown>>({ rows: [], columns: cols, columnStore: store, ...(v.engine && { columnarEngine: v.engine }) });
        const samples: number[] = [];
        const kernel: number[] = [];
        let value: number | null = null;
        let build: string | undefined;
        for (let run = 0; run < 5; run++) {
          const t0 = performance.now();
          const r = await api.aggregateColumn('sum', 'amount');
          samples.push(performance.now() - t0);
          kernel.push(r.elapsedMs);
          value = r.value;
          build = r.build;
        }
        // The first run includes reading the store and loading the engine; later runs reuse the loaded column only for the engine.
        results.push({ rows, variant: v.name, selectedBuild: build ?? 'n/a', sum: value, firstRunMs: +samples[0]!.toFixed(1), medianMs: +[...samples].sort((a, b) => a - b)[2]!.toFixed(1), bestMs: +Math.min(...samples).toFixed(1) });
        v.engine?.dispose();
        api.dispose();
      }
      store.close();
    }
    writeFileSync(process.env.WARUI_BENCH_OUT ?? 'bench-result.json', JSON.stringify({ node: process.version, platform: `${process.platform}-${process.arch}`, results }, null, 2));
  }, 600_000);
});
