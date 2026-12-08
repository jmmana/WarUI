import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target);\nlet spanish = false;\ne.demo.toggle('Spanish text', false, (on) => (spanish = on));\nconst dialog = target.ownerDocument.createElement('div');\ndialog.setAttribute('role', 'alertdialog');\ndialog.className = 'wgd-editor';\ndialog.hidden = true;\ne.demo.view.element.append(dialog);\ne.demo.button('Delete row', () => {\n  const row = e.store.find(e.active().id);\n  if (!row) return;\n  const text = target.ownerDocument.createElement('p');\n  text.textContent = spanish ? `¿Eliminar a ${row.name}?` : `Delete ${row.name}?`;\n  dialog.setAttribute('aria-label', text.textContent);\n  const choice = (label: string, run: () => void) => {\n    const button = target.ownerDocument.createElement('button');\n    button.type = 'button';\n    button.className = 'wgd-btn';\n    button.textContent = label;\n    button.addEventListener('click', () => {\n      run();\n      dialog.hidden = true;\n    });\n    return button;\n  };\n  dialog.replaceChildren(text, choice(spanish ? 'Cancelar' : 'Keep', () => {}), choice(spanish ? 'Eliminar' : 'Confirm', () => e.store.remove([row.id])));\n  dialog.hidden = false;\n});";

export default {
  featureId: 'GRID-A14-F39',
  title: 'Delete confirmation dialog',
  description:
    'Before a row is removed, the grid shows a built-in confirmation dialog with localizable title, message and button texts. Apps can supply their own message per row or replace the dialog with their own async confirm function.',
  expectedBehavior:
    'Deleting opens a dialog naming the row(s); cancel keeps them; confirm deletes them; text changes with the locale.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'confirmDelete',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'title',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'message(rows)',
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
    let spanish = false;
    e.demo.toggle('Spanish text', false, (on) => (spanish = on));
    const dialog = target.ownerDocument.createElement('div');
    dialog.setAttribute('role', 'alertdialog');
    dialog.className = 'wgd-editor';
    dialog.hidden = true;
    e.demo.view.element.append(dialog);
    e.demo.button('Delete row', () => {
      const row = e.store.find(e.active().id);
      if (!row) return;
      const text = target.ownerDocument.createElement('p');
      text.textContent = spanish
        ? `¿Eliminar a ${row.name}?`
        : `Delete ${row.name}?`;
      dialog.setAttribute('aria-label', text.textContent);
      const choice = (label: string, run: () => void) => {
        const button = target.ownerDocument.createElement('button');
        button.type = 'button';
        button.className = 'wgd-btn';
        button.textContent = label;
        button.addEventListener('click', () => {
          run();
          dialog.hidden = true;
        });
        return button;
      };
      dialog.replaceChildren(
        text,
        choice(spanish ? 'Cancelar' : 'Keep', () => {}),
        choice(spanish ? 'Eliminar' : 'Confirm', () =>
          e.store.remove([row.id]),
        ),
      );
      dialog.hidden = false;
    });
  },
} satisfies Example;
