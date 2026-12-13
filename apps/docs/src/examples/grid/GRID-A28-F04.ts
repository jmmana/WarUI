import { mountGridDemo } from './_demo/index.js';
import { seededRandom, generateStandardDataset, standardOperationMarkers } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, seededRandom, generateStandardDataset, standardOperationMarkers } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const d = generateStandardDataset(42);\n    const same = JSON.stringify(d.slice(0, 50)) === JSON.stringify(generateStandardDataset(42).slice(0, 50));\n    const pairs: [string, string][] = [\n      ['Rows x columns', `${d.length} x ${Object.keys(d[0] ?? {}).length}`],\n      ['Filter matches', `${((d.filter((r) => r.text === 'match').length / d.length) * 100).toFixed(1)}%`],\n      ['Distinct groups', String(new Set(d.map((r) => r.group)).size)],\n      ['Same seed identical', String(same)],\n      ['Sort marker', `${standardOperationMarkers.sort.start} -> ${standardOperationMarkers.sort.end}`],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Standard 10K x 20 operation suite\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F04',
  title: 'Standard 10K x 20 operation suite',
  description:
    'A seeded dataset of 10,000 rows by 20 columns with documented start and end markers per operation.',
  expectedBehavior:
    'The same seed gives identical data, about 10 percent of rows match the filter and there are 50 groups.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'seededRandom',
      description:
        'Deterministic PRNG (mulberry32).',
    },
    {
      kind: 'Function',
      name: 'generateStandardDataset',
      description:
        'Deterministic PRNG (mulberry32). / export function seededRandom(seed: number): () => number {   let a = seed >>> 0;   return () => {     a = (a + 0x6d2b79f5) >>> 0;     let t = a;     t = Math.imul(t ^ (t >>> 15), t | 1);     t ^= t + Math.imul(t ^ (t >>> 7), t | 61);     return ((t ^ (t >>> 14)) >>> 0) / 4294967296;   }; }  / Standard dataset: same seed gives identical rows.',
    },
    {
      kind: 'Function',
      name: 'standardOperationMarkers',
      description:
        'Deterministic PRNG (mulberry32). / export function seededRandom(seed: number): () => number {   let a = seed >>> 0;   return () => {     a = (a + 0x6d2b79f5) >>> 0;     let t = a;     t = Math.imul(t ^ (t >>> 15), t | 1);     t ^= t + Math.imul(t ^ (t >>> 7), t | 61);     return ((t ^ (t >>> 14)) >>> 0) / 4294967296;   }; }  / Standard dataset: same seed gives identical rows. / export function generateStandardDataset(seed: number, rows = 10_000, cols = 20): Record<string, string | number>[] {   const rnd = seededRandom(seed);   return Array.from({ length: rows }, (_, r) => {     const row: Record<string, string | number> = { id: r, group: `g${Math.floor(rnd()  50)}`, text: rnd() < 0.1 ? 'match' : 'other' };     for (let c = 3; c < cols; c++) row[`n${c}`] = Math.round(rnd()  1e6);     return row;   }); }  / Operation timing markers documented for the suite.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const d = generateStandardDataset(42);
    const same = JSON.stringify(d.slice(0, 50)) === JSON.stringify(generateStandardDataset(42).slice(0, 50));
    const pairs: [string, string][] = [
      ['Rows x columns', `${d.length} x ${Object.keys(d[0] ?? {}).length}`],
      ['Filter matches', `${((d.filter((r) => r.text === 'match').length / d.length) * 100).toFixed(1)}%`],
      ['Distinct groups', String(new Set(d.map((r) => r.group)).size)],
      ['Same seed identical', String(same)],
      ['Sort marker', `${standardOperationMarkers.sort.start} -> ${standardOperationMarkers.sort.end}`],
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
      label: 'Standard 10K x 20 operation suite',
    });
    void demo;
  },
} satisfies Example;
