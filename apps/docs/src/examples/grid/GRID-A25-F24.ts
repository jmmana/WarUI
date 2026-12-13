import { mountGridDemo } from './_demo/index.js';
import {
  gridConvertFigmaTokens,
  gridMissingFigmaVariables,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridConvertFigmaTokens, gridMissingFigmaVariables } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst known = ['--war-color-accent', '--war-grid-border-color', '--war-grid-header-bg'];\nconst vars = [{ name: 'Color/Accent', value: 'var(--brand)' }, { name: 'Grid/Border/Color', value: 'var(--edge)' }, { name: 'mystery', value: '1' }];\nconst r = gridConvertFigmaTokens(vars, known);\n    const pairs: [string, string][] = [\n      ['Converted', JSON.stringify(r.tokens)],\n      ['Unknown', r.unknown.join(', ')],\n      ['Missing in kit', gridMissingFigmaVariables(vars, known).join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Figma design kit with token export\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F24',
  title: 'Figma design kit with token export',
  description:
    'A Figma variables export converts to grid theme tokens, flagging unknown tokens and missing variables.',
  expectedBehavior:
    'Known variables convert and the bogus one is reported as unknown.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridConvertFigmaTokens',
      description:
        "Converts Figma variable names like 'color/accent' to --war-color-accent tokens; unknown tokens are reported.",
    },
    {
      kind: 'Function',
      name: 'gridMissingFigmaVariables',
      description:
        'Every known token must have a Figma variable; returns the missing ones.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const known = [
      '--war-color-accent',
      '--war-grid-border-color',
      '--war-grid-header-bg',
    ];
    const vars = [
      { name: 'Color/Accent', value: 'var(--brand)' },
      { name: 'Grid/Border/Color', value: 'var(--edge)' },
      { name: 'mystery', value: '1' },
    ];
    const r = gridConvertFigmaTokens(vars, known);
    const pairs: [string, string][] = [
      ['Converted', JSON.stringify(r.tokens)],
      ['Unknown', r.unknown.join(', ')],
      ['Missing in kit', gridMissingFigmaVariables(vars, known).join(', ')],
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
      label: 'Figma design kit with token export',
    });
    void demo;
  },
} satisfies Example;
