import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target);\nconst drawer = e.demo.box('Drawer');\nconst name = target.ownerDocument.createElement('input');\nname.setAttribute('aria-label', 'Drawer name');\ndrawer.append(name);\nlet at = 0;\nlet discard = false;\nconst open = (next: number) => {\n  const rows = e.demo.grid.getVisibleRows();\n  const current = rows[at];\n  if (current && name.value && name.value !== current.name && !discard) e.store.update(current.id, { name: name.value });\n  at = Math.max(0, Math.min(rows.length - 1, next));\n  name.value = e.demo.grid.getVisibleRows()[at]!.name;\n  e.log.add(`drawer shows row ${at + 1}`);\n};\ne.demo.toggle('Discard unsaved on switch', false, (on) => (discard = on));\ne.demo.button('Previous', () => open(at - 1));\ne.demo.button('Next', () => open(at + 1));\nname.value = e.store.rows()[0]!.name;";

export default {
  featureId: 'GRID-A14-F26',
  title: 'Drawer Edit Panel',
  description:
    'Edits the selected row in a side drawer while the grid stays visible and interactive. Users can move to the previous or next row from the drawer. This works well for reviewing records one after another while keeping the list in view.',
  expectedBehavior:
    "Selecting a row opens it in the drawer, and the grid highlights that row. The Previous and Next buttons follow the grid's current sort and filter order. If the user switches rows with unsaved changes, the configured policy applies.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "editMode: 'drawer'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'openDrawer(rowId)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "drawerPosition: 'right'|'left'|'bottom'",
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
    const drawer = e.demo.box('Drawer');
    const name = target.ownerDocument.createElement('input');
    name.setAttribute('aria-label', 'Drawer name');
    drawer.append(name);
    let at = 0;
    let discard = false;
    const open = (next: number) => {
      const rows = e.demo.grid.getVisibleRows();
      const current = rows[at];
      if (current && name.value && name.value !== current.name && !discard)
        e.store.update(current.id, { name: name.value });
      at = Math.max(0, Math.min(rows.length - 1, next));
      name.value = e.demo.grid.getVisibleRows()[at]!.name;
      e.log.add(`drawer shows row ${at + 1}`);
    };
    e.demo.toggle('Discard unsaved on switch', false, (on) => (discard = on));
    e.demo.button('Previous', () => open(at - 1));
    e.demo.button('Next', () => open(at + 1));
    name.value = e.store.rows()[0]!.name;
  },
} satisfies Example;
