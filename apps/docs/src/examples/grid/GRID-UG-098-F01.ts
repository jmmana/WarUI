import { mountGridDemo } from './_demo/index.js';
import { checkGridPrChecklist } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, checkGridPrChecklist } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const good = checkGridPrChecklist({ branch: 'fix/sort-ties', commitMessages: ['fix(sort): stable ties'], hasTests: true, hasDocsExample: true, hasChangelogEntry: true });\n    const bad = checkGridPrChecklist({ branch: 'My Branch', commitMessages: ['updated stuff'], hasTests: false, hasDocsExample: true, hasChangelogEntry: true });\n    const pairs: [string, string][] = [\n      ['Compliant PR', `${good.filter((x) => x.ok).length} of ${good.length} pass`],\n      ['Sloppy PR failures', bad.filter((x) => !x.ok).map((x) => x.item).join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Contributing guide PR checklist\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-098-F01',
  title: 'Contributing guide PR checklist',
  description:
    'A PR is checked against branch, commit, test, docs and changelog rules.',
  expectedBehavior: 'A compliant PR passes and a sloppy one lists failures.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'checkGridPrChecklist',
      description:
        'Checks a PR against the contributor guide: branch naming, conventional commits, tests, docs example, changelog.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const good = checkGridPrChecklist({
      branch: 'fix/sort-ties',
      commitMessages: ['fix(sort): stable ties'],
      hasTests: true,
      hasDocsExample: true,
      hasChangelogEntry: true,
    });
    const bad = checkGridPrChecklist({
      branch: 'My Branch',
      commitMessages: ['updated stuff'],
      hasTests: false,
      hasDocsExample: true,
      hasChangelogEntry: true,
    });
    const pairs: [string, string][] = [
      [
        'Compliant PR',
        `${good.filter((x) => x.ok).length} of ${good.length} pass`,
      ],
      [
        'Sloppy PR failures',
        bad
          .filter((x) => !x.ok)
          .map((x) => x.item)
          .join('; '),
      ],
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
      label: 'Contributing guide PR checklist',
    });
    void demo;
  },
} satisfies Example;
