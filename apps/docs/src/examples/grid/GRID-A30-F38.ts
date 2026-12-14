import { mountGridDemo } from './_demo/index.js';
import { resolveGridMigrationSkills } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolveGridMigrationSkills } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const available = ['skills/migrate-v2/SKILL.md', 'skills/migrate-v3/SKILL.md', 'skills/migrate-v4/SKILL.md'];\n    const pairs: [string, string][] = [\n      ['1 to 3', resolveGridMigrationSkills(available, 1, 3).join(', ')],\n      ['3 to 3', resolveGridMigrationSkills(available, 3, 3).join(', ') || 'none'],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Migration skills for majors\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F38',
  title: 'Migration skills for majors',
  description: 'Each crossed major contributes its migration skill.',
  expectedBehavior: 'Upgrading 1 to 3 lists the v2 and v3 skills.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolveGridMigrationSkills',
      description:
        'Resolves the migration skill files to ship for a major upgrade, in order.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const available = [
      'skills/migrate-v2/SKILL.md',
      'skills/migrate-v3/SKILL.md',
      'skills/migrate-v4/SKILL.md',
    ];
    const pairs: [string, string][] = [
      ['1 to 3', resolveGridMigrationSkills(available, 1, 3).join(', ')],
      [
        '3 to 3',
        resolveGridMigrationSkills(available, 3, 3).join(', ') || 'none',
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
      label: 'Migration skills for majors',
    });
    void demo;
  },
} satisfies Example;
