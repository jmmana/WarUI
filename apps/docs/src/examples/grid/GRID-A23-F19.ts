import { mountGridDemo } from './_demo/index.js';
import {
  prefersReducedMotion,
  onReducedMotionChange,
  resolveScrollBehavior,
  motionDuration,
  flashStyle,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'scroll smooth',
  'scroll auto',
  'transition 200 ms',
  'row flash',
  'column resize 120 ms',
];

const snippet =
  "import { defineWarGrid, prefersReducedMotion, onReducedMotionChange, resolveScrollBehavior, motionDuration, flashStyle } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { reduced: false };\nconst inputs: string[] = ['scroll smooth','scroll auto','transition 200 ms','row flash','column resize 120 ms'];\nconst compute = (v: string): string => (() => { const r = s.reduced as boolean; if (v.startsWith('scroll')) return resolveScrollBehavior(v.endsWith('smooth') ? 'smooth' : 'auto', r); if (v === 'row flash') return flashStyle(r); return String(motionDuration(Number(v.replace(/\\D+/g, '')), r)) + ' ms'; })();\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Reduced motion support\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Behaviour\", width: 260 },\n  { id: 'result', field: 'result', header: \"Used\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F19',
  title: 'Reduced motion support',
  description:
    'Smooth scrolling, transitions and flashes switch to instant or static forms when the user prefers reduced motion.',
  expectedBehavior:
    'Turning on "Reduced motion" changes every behaviour to its instant or static form.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'prefersReducedMotion',
      description: 'Reads prefers-reduced-motion.',
    },
    {
      kind: 'Function',
      name: 'resolveScrollBehavior',
      description: 'smooth only when allowed.',
    },
    {
      kind: 'Function',
      name: 'motionDuration',
      description: '0 ms when reduced.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { reduced: false };
    const compute = (v: string): string =>
      (() => {
        const r = s.reduced as boolean;
        if (v.startsWith('scroll'))
          return resolveScrollBehavior(
            v.endsWith('smooth') ? 'smooth' : 'auto',
            r,
          );
        if (v === 'row flash') return flashStyle(r);
        return String(motionDuration(Number(v.replace(/\D+/g, '')), r)) + ' ms';
      })();
    const pairs = (): [string, string][] =>
      inputs.map((v): [string, string] => [v, compute(v)]);
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Behaviour', width: 260 },
        { id: 'result', field: 'result', header: 'Used', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Reduced motion support',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Prefers reduced motion', false, (checked) => {
      s.reduced = checked;
      update();
    });
  },
} satisfies Example;
