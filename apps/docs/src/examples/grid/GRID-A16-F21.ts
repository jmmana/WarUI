import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';

const source =
  "import { mountGroupingDemo } from './_demo/grouping-demo.js';\n\n    const { kit, demo } = mountGroupingDemo(target, { checkboxes: true });\n    const out = demo.output('Selected rows', '0');\n    kit.on('selectionChanged', () => (out.value = String(kit.getSelectedRows().length)));\n    demo.toggle('Only Anvil', false, (on) => kit.setFilter(on ? (row) => row.product === 'Anvil' : undefined));";

export default {
  featureId: 'GRID-A16-F21',
  title: 'Group selection with tri-state checkboxes',
  description:
    'Selecting a group row selects all of its filtered descendants, and partial selections show an indeterminate state. Developers choose whether group selection includes rows hidden by filters.',
  expectedBehavior:
    'Group checkboxes select every filtered row below them and show a mixed state when only some are selected.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.selection.mode',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.selection.groupSelects (descendants | filteredDescendants | none)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'events.selectionChanged',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.getSelectedRows',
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
    const { kit, demo } = mountGroupingDemo(target, { checkboxes: true });
    const out = demo.output('Selected rows', '0');
    kit.on(
      'selectionChanged',
      () => (out.value = String(kit.getSelectedRows().length)),
    );
    demo.toggle('Only Anvil', false, (on) =>
      kit.setFilter(on ? (row) => row.product === 'Anvil' : undefined),
    );
  },
} satisfies Example;
