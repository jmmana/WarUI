import { mountGridDemo } from './_demo/index.js';
import { createWizard } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createWizard } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst required = (step: { fields: readonly string[] }, values: Readonly<Record<string, unknown>>) =>\n  Object.fromEntries(step.fields.filter((f) => !values[f]).map((f) => [f, 'Required']));\nconst saved: unknown[] = [];\nconst wizard = createWizard({\n  steps: [{ title: 'Person', fields: ['name'] }, { title: 'Plan', fields: ['plan'] }],\n  stepValidate: required,\n  onSave: (values) => saved.push(values),\n});\nconst blocked = wizard.next();\nwizard.set('name', 'Ada');\nwizard.next();\nwizard.previous();\nwizard.next();\nwizard.set('plan', 'pro');\nwizard.save();\nconst pairs: [string, string][] = [\n  ['Next with an empty step', JSON.stringify(blocked.errors)],\n  ['Name kept after Back', String(wizard.values()['name'])],\n  ['Saved once', JSON.stringify(saved)],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Wizard-style multi-step edit dialog\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A14-F55',
  title: 'Wizard-style multi-step edit dialog',
  description:
    'An edit form split into steps that validate before moving on and save all steps as one change.',
  expectedBehavior:
    'Next is blocked while a step has errors, earlier values are kept, and save writes everything at once.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createWizard',
      description: 'Creates the stepper with next, previous, save and cancel.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const required = (
      step: { fields: readonly string[] },
      values: Readonly<Record<string, unknown>>,
    ) =>
      Object.fromEntries(
        step.fields.filter((f) => !values[f]).map((f) => [f, 'Required']),
      );
    const saved: unknown[] = [];
    const wizard = createWizard({
      steps: [
        { title: 'Person', fields: ['name'] },
        { title: 'Plan', fields: ['plan'] },
      ],
      stepValidate: required,
      onSave: (values) => saved.push(values),
    });
    const blocked = wizard.next();
    wizard.set('name', 'Ada');
    wizard.next();
    wizard.previous();
    wizard.next();
    wizard.set('plan', 'pro');
    wizard.save();
    const pairs: [string, string][] = [
      ['Next with an empty step', JSON.stringify(blocked.errors)],
      ['Name kept after Back', String(wizard.values()['name'])],
      ['Saved once', JSON.stringify(saved)],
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
      label: 'Wizard-style multi-step edit dialog',
    });
    void demo;
  },
} satisfies Example;
