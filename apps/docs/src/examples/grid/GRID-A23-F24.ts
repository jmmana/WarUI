import { mountGridDemo } from './_demo/index.js';
import { validateRendererContract } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, validateRendererContract } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nconst good = { tag: 'span', children: [{ tag: 'button', attrs: { 'aria-label': 'Delete row' } }] };\nconst bad = { tag: 'div', role: 'gridcell', children: [{ tag: 'button' }, { tag: 'a', text: 'Open', attrs: { tabindex: '2' } }] };\nconst findings = validateRendererContract(s.t ? bad : good);\nreturn findings.length === 0 ? [['Findings', 'none, the renderer follows the contract']] : findings.map((f): [string, string] => [f.code, f.path + ': ' + f.message]);\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Accessible Custom Cell Renderer Contract\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A23-F24',
  title: 'Accessible Custom Cell Renderer Contract',
  description:
    'A development-time validator for the renderer authoring contract: no grid roles inside a cell, names on interactive elements, no positive tabindex and no focusable content hidden from assistive technology.',
  expectedBehavior:
    'A compliant renderer gives no findings, and each broken rule is reported with its code.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'validateRendererContract',
      description: 'Checks a rendered cell tree against the contract.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      const good = {
        tag: 'span',
        children: [{ tag: 'button', attrs: { 'aria-label': 'Delete row' } }],
      };
      const bad = {
        tag: 'div',
        role: 'gridcell',
        children: [
          { tag: 'button' },
          { tag: 'a', text: 'Open', attrs: { tabindex: '2' } },
        ],
      };
      const findings = validateRendererContract(s.t ? bad : good);
      return findings.length === 0
        ? [['Findings', 'none, the renderer follows the contract']]
        : findings.map((f): [string, string] => [
            f.code,
            f.path + ': ' + f.message,
          ]);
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
      label: 'Accessible Custom Cell Renderer Contract',
    });
    demo.toggle('Broken renderer', true, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
