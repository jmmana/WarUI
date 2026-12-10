import { mountGridDemo } from './_demo/index.js';
import {
  createSeriesDetectorRegistry,
  fiscalQuarterDetector,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createSeriesDetectorRegistry, fiscalQuarterDetector } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst reg = createSeriesDetectorRegistry();\nif (s.t) reg.register(fiscalQuarterDetector);\nreturn [\n  ['Seed FY24-Q3, next 3', reg.fill(['FY24-Q3'], 3).join(', ')],\n  ['Seed FY24-Q4, next 2', reg.fill(['FY24-Q4'], 2).join(', ')],\n  ['Detector used', reg.find(['FY24-Q3'])?.id ?? 'built-in text and number'],\n];\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Custom series providers\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F19',
  title: 'Custom series providers',
  description:
    'Developers register series detectors, such as fiscal quarters, with a priority. They run before the built-in detectors and the first match wins.',
  expectedBehavior:
    'With the custom detector on, FY24-Q3 continues as FY24-Q4 and FY25-Q1. With it off, the built-in text and number rule gives FY24-Q5.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSeriesDetectorRegistry',
      description: 'Registry of detectors ordered by priority.',
    },
    {
      kind: 'Constant',
      name: 'fiscalQuarterDetector',
      description: 'Detector for FYyy-Qn labels.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const reg = createSeriesDetectorRegistry();
      if (s.t) reg.register(fiscalQuarterDetector);
      return [
        ['Seed FY24-Q3, next 3', reg.fill(['FY24-Q3'], 3).join(', ')],
        ['Seed FY24-Q4, next 2', reg.fill(['FY24-Q4'], 2).join(', ')],
        [
          'Detector used',
          reg.find(['FY24-Q3'])?.id ?? 'built-in text and number',
        ],
      ];
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Custom series providers',
    });
    demo.toggle('Custom detector', true, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
