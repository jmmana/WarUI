import { mountGridDemo } from './_demo/index.js';
import { renderGridTooltipMarkdown } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, renderGridTooltipMarkdown } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const segs = renderGridTooltipMarkdown('Press **Enter** to run `commit()` <script>x</script>');\n    const pairs: [string, string][] = [\n      ['Segments', segs.map((s) => `${s.type}:${s.text}`).join(' | ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Sanitized Markdown tooltips\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A07-F63',
  title: 'Sanitized Markdown tooltips',
  description: 'Tooltip Markdown becomes typed segments with markup stripped.',
  expectedBehavior: 'Bold and code survive and html tags are removed.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'renderGridTooltipMarkdown',
      description:
        'Renders tooltip Markdown into safe plain segments (bold, code) and strips everything else.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const segs = renderGridTooltipMarkdown(
      'Press **Enter** to run `commit()` <script>x</script>',
    );
    const pairs: [string, string][] = [
      ['Segments', segs.map((s) => `${s.type}:${s.text}`).join(' | ')],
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
      label: 'Sanitized Markdown tooltips',
    });
    void demo;
  },
} satisfies Example;
