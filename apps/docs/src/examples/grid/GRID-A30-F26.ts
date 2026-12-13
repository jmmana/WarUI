import { mountGridDemo } from './_demo/index.js';
import {
  lintGridDocsPage,
  scaffoldGridDocsPage,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, lintGridDocsPage, scaffoldGridDocsPage } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const good = lintGridDocsPage(scaffoldGridDocsPage('GRID-A30-F26', 'Docs kit'));\n    const bad = lintGridDocsPage({ frontmatter: { featureId: 'nope' }, body: '' });\n    const pairs: [string, string][] = [\n      ['Scaffolded page problems', String(good.length)],\n      ['Broken page problems', bad.join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Docs authoring kit\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F26',
  title: 'Docs authoring kit',
  description:
    'Feature pages scaffold with valid frontmatter and a linter checks them.',
  expectedBehavior: 'Scaffolded pages pass and broken ones list problems.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'lintGridDocsPage',
      description:
        'Lints a feature page: required frontmatter, featureId format and non-empty body.',
    },
    {
      kind: 'Function',
      name: 'scaffoldGridDocsPage',
      description: 'Scaffolds a feature page with valid frontmatter.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const good = lintGridDocsPage(
      scaffoldGridDocsPage('GRID-A30-F26', 'Docs kit'),
    );
    const bad = lintGridDocsPage({
      frontmatter: { featureId: 'nope' },
      body: '',
    });
    const pairs: [string, string][] = [
      ['Scaffolded page problems', String(good.length)],
      ['Broken page problems', bad.join('; ')],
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
      label: 'Docs authoring kit',
    });
    void demo;
  },
} satisfies Example;
