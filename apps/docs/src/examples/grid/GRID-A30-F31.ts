import { mountGridDemo } from './_demo/index.js';
import { planGridSkillInstall } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, planGridSkillInstall } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const p = planGridSkillInstall([{ name: 'grid-columns', path: 'skills/grid-columns' }, { name: 'grid-filters', path: 'skills/grid-filters' }], '.claude/skills', ['.claude/skills/grid-columns/SKILL.md']);\n    const pairs: [string, string][] = [\n      ['To install', p.installs.map((i) => i.to).join(', ')],\n      ['Skipped', String(p.skipped)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Agent skills install\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F31',
  title: 'Agent skills install',
  description:
    'Packaged skills copy into an agent directory without overwriting.',
  expectedBehavior: 'Existing skills are skipped.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'planGridSkillInstall',
      description:
        'Plans copying packaged SKILL.md files into an agent directory without overwriting existing ones.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const p = planGridSkillInstall(
      [
        { name: 'grid-columns', path: 'skills/grid-columns' },
        { name: 'grid-filters', path: 'skills/grid-filters' },
      ],
      '.claude/skills',
      ['.claude/skills/grid-columns/SKILL.md'],
    );
    const pairs: [string, string][] = [
      ['To install', p.installs.map((i) => i.to).join(', ')],
      ['Skipped', String(p.skipped)],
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
      label: 'Agent skills install',
    });
    void demo;
  },
} satisfies Example;
