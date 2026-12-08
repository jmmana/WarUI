import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "let locked = false;\nconst e = mountEditDemo(target);\ne.demo.toggle('Locked user', false, (on) => {\n  locked = on;\n  archive.hidden = on;\n});\ne.demo.button('Edit action', () => e.start(e.active().id, 'name'));\ne.demo.button('Save action', () => e.commit());\ne.demo.button('Cancel action', () => e.close());\ne.demo.button('Delete action', () => !locked && e.store.remove([e.active().id]));\nconst archive = e.demo.button('Archive action', () => e.log.add(`archived row ${e.active().id}`));";

export default {
  featureId: 'GRID-A14-F37',
  title: 'Row action buttons column',
  description:
    'A command column holds built-in buttons (edit, delete, save, cancel, duplicate) and custom buttons, each with icon, label, tooltip and click handler. Visibility and disabled state are computed per row, so a "save" button appears only in edited rows. This also covers the command-column idea listed in a later part.',
  expectedBehavior:
    'Edit switches the row to edit mode and swaps to save/cancel; the custom action is hidden for locked users; delete removes the row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columns[].type = 'actions'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'actions',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'id',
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
    let locked = false;
    const e = mountEditDemo(target);
    e.demo.toggle('Locked user', false, (on) => {
      locked = on;
      archive.hidden = on;
    });
    e.demo.button('Edit action', () => e.start(e.active().id, 'name'));
    e.demo.button('Save action', () => e.commit());
    e.demo.button('Cancel action', () => e.close());
    e.demo.button(
      'Delete action',
      () => !locked && e.store.remove([e.active().id]),
    );
    const archive = e.demo.button('Archive action', () =>
      e.log.add(`archived row ${e.active().id}`),
    );
  },
} satisfies Example;
