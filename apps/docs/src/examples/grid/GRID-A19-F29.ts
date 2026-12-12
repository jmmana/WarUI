import { mountGridDemo } from './_demo/index.js';
import {
  layoutPager,
  layoutWidth,
  formatPagerInfo,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, layoutPager, layoutWidth, formatPagerInfo } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst widths = [320, 480, 900];\nconst pairs: [string, string][] = widths.map((width) => {\n  const layout = layoutPager(width, 50, 100, 1000);\n  return [width + ' px adaptive', layout.items.join(' ') + (layout.showInfo ? ' + info' : '') + (layout.showSizeSelector ? ' + size' : '') + ' (' + layoutWidth(layout) + ' px)'];\n});\npairs.push(['Compact, page 7 of 20', layoutPager(900, 7, 20, 200, { displayMode: 'compact' }).items.join(' ')]);\npairs.push(['Info template', formatPagerInfo('Page {page} of {pages} ({items} items)', 2, 5, 48)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Adaptive and responsive pager\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F29',
  title: 'Adaptive and responsive pager',
  description:
    'The pager switches between full, compact and adaptive layouts and drops parts as the grid narrows.',
  expectedBehavior:
    'Adaptive mode never overflows, the info template fills page, page count and item count, and compact mode keeps previous, next and the current page.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'layoutPager',
      description: 'Computes buttons, info and size selector for a width.',
    },
    {
      kind: 'Function',
      name: 'formatPagerInfo',
      description: 'Fills the info template.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const widths = [320, 480, 900];
    const pairs: [string, string][] = widths.map((width) => {
      const layout = layoutPager(width, 50, 100, 1000);
      return [
        width + ' px adaptive',
        layout.items.join(' ') +
          (layout.showInfo ? ' + info' : '') +
          (layout.showSizeSelector ? ' + size' : '') +
          ' (' +
          layoutWidth(layout) +
          ' px)',
      ];
    });
    pairs.push([
      'Compact, page 7 of 20',
      layoutPager(900, 7, 20, 200, { displayMode: 'compact' }).items.join(' '),
    ]);
    pairs.push([
      'Info template',
      formatPagerInfo('Page {page} of {pages} ({items} items)', 2, 5, 48),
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
      label: 'Adaptive and responsive pager',
    });
    void demo;
  },
} satisfies Example;
