import { mountGridDemo } from './_demo/index.js';
import {
  gridRequiredThemeTokens,
  gridGenerateAiTheme,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridRequiredThemeTokens, gridGenerateAiTheme } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nlet requests = 0;\nconst gen = () => { requests += 1; return Promise.resolve({ '--war-color-text': 'var(--t)', '--war-color-surface': 'var(--s)' }); };\nconst off = await gridGenerateAiTheme('calm blue', { enabled: false }, gen, () => 10);\nconst afterOff = requests;\nconst on = await gridGenerateAiTheme('calm blue', { enabled: true }, gen, () => 3);\n    const pairs: [string, string][] = [\n      ['Requests while disabled', String(afterOff) + ' (requested: ' + off.requested + ')'],\n      ['Requests when enabled', String(requests)],\n      ['Missing tokens', on.missing.join(', ')],\n      ['Contrast issues', on.issues.join('; ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Opt-in AI theme generator\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F32',
  title: 'Opt-in AI theme generator',
  description:
    'The generator sends nothing until enabled and validates required tokens and contrast of the result.',
  expectedBehavior:
    'Disabled makes no request; enabled reports missing tokens and low contrast.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridRequiredThemeTokens',
      description: 'gridRequiredThemeTokens',
    },
    {
      kind: 'Function',
      name: 'gridGenerateAiTheme',
      description:
        'Does nothing (no request) until enabled; validates required tokens and contrast ratio pairs.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    let requests = 0;
    const gen = () => {
      requests += 1;
      return Promise.resolve({
        '--war-color-text': 'var(--t)',
        '--war-color-surface': 'var(--s)',
      });
    };
    const off = await gridGenerateAiTheme(
      'calm blue',
      { enabled: false },
      gen,
      () => 10,
    );
    const afterOff = requests;
    const on = await gridGenerateAiTheme(
      'calm blue',
      { enabled: true },
      gen,
      () => 3,
    );
    const pairs: [string, string][] = [
      [
        'Requests while disabled',
        String(afterOff) + ' (requested: ' + off.requested + ')',
      ],
      ['Requests when enabled', String(requests)],
      ['Missing tokens', on.missing.join(', ')],
      ['Contrast issues', on.issues.join('; ')],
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
      label: 'Opt-in AI theme generator',
    });
    void demo;
  },
} satisfies Example;
