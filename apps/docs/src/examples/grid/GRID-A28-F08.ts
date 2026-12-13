import { mountGridDemo } from './_demo/index.js';
import {
  generateChunked,
  renderedRowBound,
  runWithTimeout,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, generateChunked, renderedRowBound, runWithTimeout } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const gen = await generateChunked(200_000, (i) => i, { chunkSize: 50_000, yieldFn: () => Promise.resolve() });\n    const pairs: [string, string][] = [\n      ['Rows generated (demo scale)', String(gen.rows.length)],\n      ['Chunks', String(gen.chunks)],\n      ['Rendered row bound', String(renderedRowBound(30, 5))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Large 1M x 50 scenario\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F08',
  title: 'Large 1M x 50 scenario',
  description:
    'Data is generated in chunks that yield to the page, rendered rows stay bounded and slow operations time out.',
  expectedBehavior:
    'One million rows generate in chunks while only viewport rows plus overscan are rendered.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'generateChunked',
      description:
        'Splits generation into chunks and yields between them so no chunk blocks too long.',
    },
    {
      kind: 'Function',
      name: 'renderedRowBound',
      description:
        'Splits generation into chunks and yields between them so no chunk blocks too long. / export async function generateChunked<T>(   total: number,   make: (index: number) => T,   options: { chunkSize?: number; yieldFn?: () => Promise<void>; cancelled?: () => boolean } = {}, ): Promise<{ rows: T[]; chunks: number; cancelled: boolean }> {   const size = options.chunkSize ?? 50_000;   const yieldFn = options.yieldFn ?? (() => new Promise<void>((r) => setTimeout(r, 0)));   const rows: T[] = [];   let chunks = 0;   for (let start = 0; start < total; start += size) {     if (options.cancelled?.()) return { rows, chunks, cancelled: true };     for (let i = start; i < Math.min(total, start + size); i++) rows.push(make(i));     chunks++;     await yieldFn();   }   return { rows, chunks, cancelled: false }; }  / Rendered row count is bounded by viewport plus overscan.',
    },
    {
      kind: 'Function',
      name: 'runWithTimeout',
      description:
        'Splits generation into chunks and yields between them so no chunk blocks too long. / export async function generateChunked<T>(   total: number,   make: (index: number) => T,   options: { chunkSize?: number; yieldFn?: () => Promise<void>; cancelled?: () => boolean } = {}, ): Promise<{ rows: T[]; chunks: number; cancelled: boolean }> {   const size = options.chunkSize ?? 50_000;   const yieldFn = options.yieldFn ?? (() => new Promise<void>((r) => setTimeout(r, 0)));   const rows: T[] = [];   let chunks = 0;   for (let start = 0; start < total; start += size) {     if (options.cancelled?.()) return { rows, chunks, cancelled: true };     for (let i = start; i < Math.min(total, start + size); i++) rows.push(make(i));     chunks++;     await yieldFn();   }   return { rows, chunks, cancelled: false }; }  / Rendered row count is bounded by viewport plus overscan. / export function renderedRowBound(viewportRows: number, overscan: number): number {   return viewportRows + overscan  2; }  / Runs an operation with a timeout, marking the result timed-out instead of hanging.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const gen = await generateChunked(200_000, (i) => i, {
      chunkSize: 50_000,
      yieldFn: () => Promise.resolve(),
    });
    const pairs: [string, string][] = [
      ['Rows generated (demo scale)', String(gen.rows.length)],
      ['Chunks', String(gen.chunks)],
      ['Rendered row bound', String(renderedRowBound(30, 5))],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Large 1M x 50 scenario',
    });
    void demo;
  },
} satisfies Example;
