import { mountGridDemo } from './_demo/index.js';
import { setGridBusy, createBusyTracker } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['50', '120', '400', '900'];

const snippet =
  "import { defineWarGrid, setGridBusy, createBusyTracker } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { after: \"150\" };\nconst inputs: string[] = ['50','120','400','900'];\nconst compute = (v: string): string => (() => { const ms = Number(v); return ms < Number(s.after) ? 'quick: busy state never shown' : 'busy shown after ' + String(s.after) + ' ms, visible at least ' + String(Math.max(ms - Number(s.after), 300)) + ' ms'; })();\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Loading and busy state\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Load time (ms)\", width: 260 },\n  { id: 'result', field: 'result', header: \"Busy behaviour\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F11',
  title: 'Loading and busy state',
  description:
    'The grid sets aria-busy only for loads that last long enough to notice, and keeps it for a minimum time to avoid flicker.',
  expectedBehavior:
    'A quick load never shows the busy state; a slow one does and stays visible for the minimum time.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'setGridBusy',
      description: 'Set or clear aria-busy.',
    },
    {
      kind: 'Function',
      name: 'createBusyTracker',
      description: 'Tracks overlapping loads with show delay and minimum time.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { after: '150' };
    const compute = (v: string): string =>
      (() => {
        const ms = Number(v);
        return ms < Number(s.after)
          ? 'quick: busy state never shown'
          : 'busy shown after ' +
              String(s.after) +
              ' ms, visible at least ' +
              String(Math.max(ms - Number(s.after), 300)) +
              ' ms';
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
        { id: 'input', field: 'input', header: 'Load time (ms)', width: 260 },
        { id: 'result', field: 'result', header: 'Busy behaviour', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Loading and busy state',
    });
    const update = () => demo.grid.setRows(rows());
    demo.input('Show after (ms)', { value: '150' }, (value) => {
      s.after = value;
      update();
    });
  },
} satisfies Example;
