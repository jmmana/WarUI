import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F21',
  title: 'Undo in lists',
  description:
    'Adding, removing and moving items are steps of their own, apart from the edits inside an item. Undo puts the same item back where it was. history.collectionStrategy snapshot keeps both lists instead of the operation.',
  expectedBehavior:
    'Remove the first stop and press Undo: it is back first. Change the list from outside and the step is skipped.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'strategy',
      label: 'history.collectionStrategy',
      type: 'select',
      default: 'operation',
      options: [
        { value: 'operation', label: 'operation' },
        { value: 'snapshot', label: 'snapshot' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.history = { collectionStrategy: 'operation', focusOnUndo: 'row' };\ngrid.addEventListener('war-collection-change', ({ detail }) => console.log(detail.kind, detail.index));",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(
      target,
      {
        history: {
          collectionStrategy: values['strategy'] as 'operation' | 'snapshot',
          focusOnUndo: 'row',
        },
        arrays: { itemFactory: () => ({ color: 'new', at: 50 }) },
        descriptors: { stops: { expanded: true, itemLabel: '{color}' } },
        value: {
          name: 'Sunset',
          stops: [
            { color: 'orange', at: 0 },
            { color: 'purple', at: 100 },
          ],
        },
      },
      {
        'war-collection-change': (event) => {
          const { kind, index } = (
            event as CustomEvent<{ kind: string; index: number }>
          ).detail;
          show(`${kind} at ${index}`);
        },
      },
    );
    addButton(target, 'Undo', () => grid.undo());
    addButton(target, 'Redo', () => grid.redo());
    show = addPanel(target, 'List changes', true);
  },
};

export default example;
