import { mountGridDemo } from './_demo/index.js';
import {
  gridTokenDefaults,
  gridApplyTokenOverrides,
  gridDerivedToken,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridTokenDefaults, gridApplyTokenOverrides, gridDerivedToken } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst ok = gridApplyTokenOverrides({ '--war-color-accent': 'var(--brand-accent)' }, '.dashboard');\nconst bad = gridApplyTokenOverrides({ '--war-grid-border-color': 'x; } body {' });\n    const pairs: [string, string][] = [\n      ['Scoped CSS', ok.css.replace(/\\n/g, ' ')],\n      ['Invalid CSS', bad.css.replace(/\\n/g, ' ')],\n      ['Dev warning', bad.warnings.join('; ')],\n      ['Derived token', gridDerivedToken('var(--war-color-accent)', 'transparent', 15)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Overriding individual tokens with plain CSS\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F06',
  title: 'Overriding individual tokens with plain CSS',
  description:
    'Tokens are overridden with plain CSS custom properties at any scope; invalid values fall back with a warning.',
  expectedBehavior:
    'A scoped block is generated and an invalid override is rejected with a warning.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridTokenDefaults',
      description: 'gridTokenDefaults',
    },
    {
      kind: 'Function',
      name: 'gridApplyTokenOverrides',
      description:
        'Validates token overrides; invalid values fall back to the default and warn.',
    },
    {
      kind: 'Function',
      name: 'gridDerivedToken',
      description: 'Derived token using color-mix with a documented fallback.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const ok = gridApplyTokenOverrides(
      { '--war-color-accent': 'var(--brand-accent)' },
      '.dashboard',
    );
    const bad = gridApplyTokenOverrides({
      '--war-grid-border-color': 'x; } body {',
    });
    const pairs: [string, string][] = [
      ['Scoped CSS', ok.css.replace(/\n/g, ' ')],
      ['Invalid CSS', bad.css.replace(/\n/g, ' ')],
      ['Dev warning', bad.warnings.join('; ')],
      [
        'Derived token',
        gridDerivedToken('var(--war-color-accent)', 'transparent', 15),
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
      label: 'Overriding individual tokens with plain CSS',
    });
    void demo;
  },
} satisfies Example;
