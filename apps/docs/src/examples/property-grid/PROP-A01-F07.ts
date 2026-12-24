import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F07',
  title: 'Arrays and index paths',
  description:
    'Arrays show one row per item, with add, remove and reorder buttons; onArrayChange reports each operation.',
  expectedBehavior:
    'Add appends what itemFactory makes; Alt+Up and Alt+Down move an item, announced as one move.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'add', label: 'allowAdd', type: 'checkbox', default: true },
    { name: 'remove', label: 'allowRemove', type: 'checkbox', default: true },
    { name: 'reorder', label: 'allowReorder', type: 'checkbox', default: true },
    {
      name: 'factory',
      label: 'itemFactory',
      type: 'select',
      default: 'empty',
      options: [
        { value: 'empty', label: 'empty' },
        { value: 'numbered', label: 'numbered' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.value = { origins: ['a.com', 'b.com', 'c.com'] };\ngrid.arrays = { allowReorder: true, itemFactory: () => '' };\ngrid.onArrayChange = ({ type, path, index, to }) => console.log(type, path, index, to);",
  ),
  async render(target, values) {
    let log = (_: string) => {};
    const grid = await renderPropertyGrid(target, {
      value: { origins: ['a.com', 'b.com', 'c.com'] },
      arrays: {
        allowAdd: Boolean(values['add']),
        allowRemove: Boolean(values['remove']),
        allowReorder: Boolean(values['reorder']),
        itemFactory: (_, list) =>
          values['factory'] === 'numbered' ? `site${list.length + 1}.com` : '',
      },
      onArrayChange: ({ type, index, to }) =>
        log(`${type} at ${index}${to === undefined ? '' : ` to ${to}`}`),
    });
    await grid.expandAll();
    log = addPanel(target, 'Array changes', true);
  },
};

export default example;
