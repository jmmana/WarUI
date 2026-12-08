import type { Example } from '../../lib/examples.js';
import { mountEditDemo, editRows } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target, { rows: editRows(5), keepEditing: () => true });\ne.demo.view.element.addEventListener(\n  'keydown',\n  (event) => {\n    const open = e.editing();\n    const rows = e.store.rows();\n    if (event.key !== 'Tab' || event.shiftKey || !open) return;\n    if (open.id !== rows.at(-1)!.id || open.field !== e.fields.at(-1)!.field) return;\n    event.preventDefault();\n    event.stopPropagation();\n    e.commit();\n    const row = e.store.add({ name: '', company: '', age: 18, gender: '', email: '' });\n    e.start(row.id, 'name');\n  },\n  true,\n);\ne.demo.button('Edit last cell', () => e.start(e.store.rows().at(-1)!.id, 'email'));";

export default {
  featureId: 'GRID-A14-F35',
  title: 'Auto-append row when tabbing past the end',
  description:
    'When the user presses Tab on the last editable cell of the last row, or Enter in the last row, the grid creates a new record (optionally prefilled with defaults or values from the previous row) and starts editing its first editable cell. If the new row is left untouched it is discarded. This also covers the "new row on Tab past last cell" idea listed in a later part.',
  expectedBehavior:
    'Tabbing out of the last cell adds a row and focuses it; leaving it empty and moving away removes it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'addRowOnTabAtEnd',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'addRowOnEnterAtEnd',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'newRowDefaults',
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
    const e = mountEditDemo(target, {
      rows: editRows(5),
      keepEditing: () => true,
    });
    e.demo.view.element.addEventListener(
      'keydown',
      (event) => {
        const open = e.editing();
        const rows = e.store.rows();
        if (event.key !== 'Tab' || event.shiftKey || !open) return;
        if (
          open.id !== rows.at(-1)!.id ||
          open.field !== e.fields.at(-1)!.field
        )
          return;
        event.preventDefault();
        event.stopPropagation();
        e.commit();
        const row = e.store.add({
          name: '',
          company: '',
          age: 18,
          gender: '',
          email: '',
        });
        e.start(row.id, 'name');
      },
      true,
    );
    e.demo.button('Edit last cell', () =>
      e.start(e.store.rows().at(-1)!.id, 'email'),
    );
  },
} satisfies Example;
