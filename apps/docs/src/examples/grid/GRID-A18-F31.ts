import { mountGridDemo } from './_demo/index.js';
import {
  gridSuggestChartType,
  gridBuildWizardModel,
  GridChartWizard,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, gridSuggestChartType, gridBuildWizardModel, GridChartWizard } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst data = { categories: ['Q1', 'Q2', 'Q3'], series: [{ name: 'Sales', values: [3, 6, 4] }] };\nconst dated = { ...data, categoryIsDate: true };\nconst wizard = new GridChartWizard(data);\nconst preview = wizard.choose('bar');\nconst finished = wizard.finish();\n    const pairs: [string, string][] = [\n      ['Suggested (3 categories, 1 series)', gridSuggestChartType(data)],\n      ['Suggested (date categories)', gridSuggestChartType(dated)],\n      ['Preview type', preview.type],\n      ['Finish equals preview', String(JSON.stringify(preview) === JSON.stringify(finished))],\n      ['Wizard steps', wizard.steps.join(' > ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Chart wizard from grid selection\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F31',
  title: 'Chart wizard from grid selection',
  description:
    'The wizard suggests a chart type from the data shape, previews every choice and finishes with the previewed model.',
  expectedBehavior:
    'The suggestion fits the data and the finished model equals the preview.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridSuggestChartType',
      description: 'Suggested chart type from the data shape.',
    },
    {
      kind: 'Function',
      name: 'gridBuildWizardModel',
      description: 'gridBuildWizardModel',
    },
    {
      kind: 'Function',
      name: 'GridChartWizard',
      description:
        'Wizard keeps nothing behind on cancel; finish returns the previewed model.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const data = {
      categories: ['Q1', 'Q2', 'Q3'],
      series: [{ name: 'Sales', values: [3, 6, 4] }],
    };
    const dated = { ...data, categoryIsDate: true };
    const wizard = new GridChartWizard(data);
    const preview = wizard.choose('bar');
    const finished = wizard.finish();
    const pairs: [string, string][] = [
      ['Suggested (3 categories, 1 series)', gridSuggestChartType(data)],
      ['Suggested (date categories)', gridSuggestChartType(dated)],
      ['Preview type', preview.type],
      [
        'Finish equals preview',
        String(JSON.stringify(preview) === JSON.stringify(finished)),
      ],
      ['Wizard steps', wizard.steps.join(' > ')],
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
      label: 'Chart wizard from grid selection',
    });
    void demo;
  },
} satisfies Example;
