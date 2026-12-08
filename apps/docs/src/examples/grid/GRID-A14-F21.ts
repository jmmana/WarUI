import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target);\nconst form = e.demo.box('Row editor');\nlet inputs: HTMLInputElement[] = [];\nconst cancel = () => {\n  inputs = [];\n  form.querySelectorAll('label').forEach((l) => l.remove());\n};\ne.demo.button('Edit row', () => {\n  cancel();\n  const row = e.store.find(e.active().id)!;\n  inputs = ['name', 'company', 'email'].map((field) => {\n    const label = target.ownerDocument.createElement('label');\n    const input = target.ownerDocument.createElement('input');\n    input.name = field;\n    input.value = String(row[field]);\n    input.dataset.id = row.id;\n    label.append(`${field} `, input);\n    form.append(label);\n    return input;\n  });\n});\ne.demo.button('Save row', () => {\n  if (!inputs[0]) return;\n  const patch = Object.fromEntries(inputs.map((i) => [i.name, i.value]));\n  e.log.add(`saved ${e.store.update(inputs[0].dataset.id!, patch).changes.length} fields`);\n  cancel();\n});\ne.demo.button('Cancel row edit', cancel);";

export default {
  featureId: 'GRID-A14-F21',
  title: 'Full-Row Edit Mode',
  description:
    'Opens editors in every editable cell of a row at the same time, with Save and Cancel actions for the whole row. Row-level validation runs before saving. This suits records whose fields depend on each other.',
  expectedBehavior:
    "Clicking Edit or pressing Enter opens all editable cells in the row. Tab moves between the row's editors. Save validates the row and writes all the changes in one operation. Cancel reverts every field.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editMode: 'row'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'startRowEdit(rowId)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'saveRow(rowId)',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const e = mountEditDemo(target);
    const form = e.demo.box('Row editor');
    let inputs: HTMLInputElement[] = [];
    const cancel = () => {
      inputs = [];
      form.querySelectorAll('label').forEach((l) => l.remove());
    };
    e.demo.button('Edit row', () => {
      cancel();
      const row = e.store.find(e.active().id)!;
      inputs = ['name', 'company', 'email'].map((field) => {
        const label = target.ownerDocument.createElement('label');
        const input = target.ownerDocument.createElement('input');
        input.name = field;
        input.value = String(row[field]);
        input.dataset.id = row.id;
        label.append(`${field} `, input);
        form.append(label);
        return input;
      });
    });
    e.demo.button('Save row', () => {
      if (!inputs[0]) return;
      const patch = Object.fromEntries(inputs.map((i) => [i.name, i.value]));
      e.log.add(
        `saved ${e.store.update(inputs[0].dataset.id!, patch).changes.length} fields`,
      );
      cancel();
    });
    e.demo.button('Cancel row edit', cancel);
  },
} satisfies Example;
