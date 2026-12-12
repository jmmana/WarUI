import { mountGridDemo } from './_demo/index.js';
import {
  connectorContexts,
  renderConnectors,
  treeIcon,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, connectorContexts, renderConnectors, treeIcon } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst depths = [0, 1, 2, 2, 1];\nconst contexts = connectorContexts(depths);\nconst pairs: [string, string][] = contexts.map((ctx, i) => [\n  'Row ' + i + ' (level ' + ctx.level + ')',\n  renderConnectors(ctx, { treeConnectors: 'solid' }).text + (ctx.isLast ? ' last' : '') + ' ' + treeIcon(i === 0 ? 'expanded' : 'leaf', { leaf: '*' }),\n]);\npairs.push(['RTL, last row', renderConnectors(contexts[4], { treeConnectors: 'solid', rtl: true }).text]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Custom tree branch connectors\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A17-F26',
  title: 'Custom tree branch connectors',
  description:
    'Branch lines link children to parents with built-in styles or a custom function, plus custom icons and indentation.',
  expectedBehavior:
    'Connectors are right at every level, custom functions receive level, isLast and ancestors, and RTL mirrors the lines.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'connectorContexts',
      description: 'Level, isLast and ancestor info for a depth-first list.',
    },
    {
      kind: 'Function',
      name: 'renderConnectors',
      description: 'Connector text and indent for one row.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const depths = [0, 1, 2, 2, 1];
    const contexts = connectorContexts(depths);
    const pairs: [string, string][] = contexts.map((ctx, i) => [
      'Row ' + i + ' (level ' + ctx.level + ')',
      renderConnectors(ctx, { treeConnectors: 'solid' }).text +
        (ctx.isLast ? ' last' : '') +
        ' ' +
        treeIcon(i === 0 ? 'expanded' : 'leaf', { leaf: '*' }),
    ]);
    pairs.push([
      'RTL, last row',
      renderConnectors(contexts[4], { treeConnectors: 'solid', rtl: true })
        .text,
    ]);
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
      label: 'Custom tree branch connectors',
    });
    void demo;
  },
} satisfies Example;
