import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target);\nconst dialog = target.ownerDocument.createElement('dialog');\ndialog.setAttribute('aria-label', 'Edit person');\ndialog.className = 'wgd-editor';\ne.demo.root.append(dialog);\ne.demo.button('Open edit dialog', () => {\n  const row = e.store.find(e.active().id)!;\n  const inputs = e.fields.map((f) => {\n    const input = target.ownerDocument.createElement('input');\n    input.name = f.field;\n    input.value = String(row[f.field]);\n    input.setAttribute('aria-label', f.header);\n    return input;\n  });\n  const button = (text: string, run: () => void) => {\n    const b = target.ownerDocument.createElement('button');\n    b.type = 'button';\n    b.className = 'wgd-btn';\n    b.textContent = text;\n    b.addEventListener('click', () => {\n      run();\n      dialog.open = false;\n    });\n    return b;\n  };\n  dialog.replaceChildren(\n    ...inputs,\n    button('Save', () => e.store.update(row.id, Object.fromEntries(inputs.map((i) => [i.name, i.name === 'age' ? Number(i.value) : i.value])))),\n    button('Cancel', () => {}),\n  );\n  dialog.open = true;\n});";

export default {
  featureId: 'GRID-A14-F25',
  title: 'Modal Form Editing',
  description:
    'Edits a row in a dialog form generated from the column definitions. It uses the same editors and validators as the grid. This suits wide records, mobile screens, and fields that are hidden in the grid.',
  expectedBehavior:
    'Double-click or Enter opens the dialog with every field. The form reuses the column editors and validators. Save commits all the fields at once. Cancel or Escape discards them and returns focus to the row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editMode: 'modal'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'openEditDialog(rowId)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'formLayout',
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
    const dialog = target.ownerDocument.createElement('dialog');
    dialog.setAttribute('aria-label', 'Edit person');
    dialog.className = 'wgd-editor';
    e.demo.root.append(dialog);
    e.demo.button('Open edit dialog', () => {
      const row = e.store.find(e.active().id)!;
      const inputs = e.fields.map((f) => {
        const input = target.ownerDocument.createElement('input');
        input.name = f.field;
        input.value = String(row[f.field]);
        input.setAttribute('aria-label', f.header);
        return input;
      });
      const button = (text: string, run: () => void) => {
        const b = target.ownerDocument.createElement('button');
        b.type = 'button';
        b.className = 'wgd-btn';
        b.textContent = text;
        b.addEventListener('click', () => {
          run();
          dialog.open = false;
        });
        return b;
      };
      dialog.replaceChildren(
        ...inputs,
        button('Save', () =>
          e.store.update(
            row.id,
            Object.fromEntries(
              inputs.map((i) => [
                i.name,
                i.name === 'age' ? Number(i.value) : i.value,
              ]),
            ),
          ),
        ),
        button('Cancel', () => {}),
      );
      dialog.open = true;
    });
  },
} satisfies Example;
