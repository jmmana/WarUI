import { mountGridDemo } from './_demo/index.js';
import { scrollScript, profileFrames, needsScrollConfirmation } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet = "import { defineWarGrid, scrollScript, profileFrames, needsScrollConfirmation } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const r = profileFrames([8, 9, 10, 11, 12, 40, 9, 8, 10, 11]);\n    const pairs: [string, string][] = [\n      ['p50 / p95', `${r.p50} / ${r.p95} ms`],\n      ['Over budget', `${r.overBudgetPercent}%`],\n      ['Long tasks', String(r.longTasks)],\n      ['Reduced motion', needsScrollConfirmation(true, false) ? 'confirmation required' : 'start'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Scroll frame-time profiler\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A28-F05',
  title: 'Scroll frame-time profiler',
  description:
    'A deterministic scroll script drives the grid while frame time and the share over budget are reported.',
  expectedBehavior:
    'Frame percentiles and the percentage over the 16.7 ms budget are shown and long tasks may be unavailable.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'scrollScript',
      description:
        'Deterministic scroll script: positions per frame for a pattern.',
    },
    {
      kind: 'Function',
      name: 'profileFrames',
      description:
        'Deterministic scroll script: positions per frame for a pattern. / export function scrollScript(pattern: WarGridScrollPattern, frames: number, extent: { x: number; y: number }): { x: number; y: number }[] {   return Array.from({ length: frames }, (_, i) => {     const t = frames <= 1 ? 1 : i / (frames - 1);     if (pattern === 'vertical') return { x: 0, y: t  extent.y };     if (pattern === 'horizontal') return { x: t  extent.x, y: 0 };     if (pattern === 'diagonal') return { x: t  extent.x, y: t  extent.y };     return i % 2 === 0 ? { x: 0, y: 0 } : { x: extent.x, y: extent.y };   }); }  / Frame-time statistics against a budget; long tasks are unavailable when not exposed.',
    },
    {
      kind: 'Function',
      name: 'needsScrollConfirmation',
      description:
        'Deterministic scroll script: positions per frame for a pattern. / export function scrollScript(pattern: WarGridScrollPattern, frames: number, extent: { x: number; y: number }): { x: number; y: number }[] {   return Array.from({ length: frames }, (_, i) => {     const t = frames <= 1 ? 1 : i / (frames - 1);     if (pattern === 'vertical') return { x: 0, y: t  extent.y };     if (pattern === 'horizontal') return { x: t  extent.x, y: 0 };     if (pattern === 'diagonal') return { x: t  extent.x, y: t  extent.y };     return i % 2 === 0 ? { x: 0, y: 0 } : { x: extent.x, y: extent.y };   }); }  / Frame-time statistics against a budget; long tasks are unavailable when not exposed. / export function profileFrames(frameMs: readonly number[], budgetMs = 16.7, longTasksMs?: readonly number[]) {   const s = [...frameMs].sort((a, b) => a - b);   const at = (p: number) => s[Math.max(0, Math.ceil((p / 100)  s.length) - 1)] ?? NaN;   return {     p50: at(50),     p95: at(95),     overBudgetPercent: frameMs.length ? (frameMs.filter((f) => f > budgetMs).length / frameMs.length)  100 : 0,     longTasks: longTasksMs ? longTasksMs.filter((t) => t > 50).length : ('unavailable' as const),   }; }  / Reduced-motion users must confirm before scripted scrolling starts.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const r = profileFrames([8, 9, 10, 11, 12, 40, 9, 8, 10, 11]);
    const pairs: [string, string][] = [
      ['p50 / p95', `${r.p50} / ${r.p95} ms`],
      ['Over budget', `${r.overBudgetPercent}%`],
      ['Long tasks', String(r.longTasks)],
      ['Reduced motion', needsScrollConfirmation(true, false) ? 'confirmation required' : 'start'],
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
      label: 'Scroll frame-time profiler',
    });
    void demo;
  },
} satisfies Example;
