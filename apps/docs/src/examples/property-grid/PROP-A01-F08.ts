import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F08',
  title: 'Copy on write or mutate',
  description:
    'updateStrategy copyOnWrite copies only the objects on the way to the edit; mutate writes into the bound ones.',
  expectedBehavior:
    'With copyOnWrite, editing a.x gives a new root and a new a, and b stays the same. With mutate nothing is replaced.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'strategy',
      label: 'updateStrategy',
      type: 'select',
      default: 'copyOnWrite',
      options: [
        { value: 'copyOnWrite', label: 'copyOnWrite' },
        { value: 'mutate', label: 'mutate' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.updateStrategy = 'copyOnWrite';\ngrid.value = { a: { x: 1 }, b: { y: 2 } };",
  ),
  async render(target, values) {
    type Bound = { a: { x: number }; b: { y: number } };
    let show = (_: string) => {};
    let previous: Bound = { a: { x: 1 }, b: { y: 2 } };
    const grid = await renderPropertyGrid(target, {
      updateStrategy: values['strategy'] as 'mutate' | 'copyOnWrite',
      value: previous,
      onPropertyChange: ({ root }) => {
        const next = root as Bound;
        show(
          `prevRoot === nextRoot: ${previous === next}\nprev.a === next.a: ${previous.a === next.a}\nprev.b === next.b: ${previous.b === next.b}`,
        );
        previous = next;
      },
    });
    await grid.expandAll();
    addButton(target, 'Edit a.x', () =>
      grid.setProperty('a.x', Number(grid.getProperty('a.x')) + 1),
    );
    addButton(target, 'Edit b.y', () =>
      grid.setProperty('b.y', Number(grid.getProperty('b.y')) + 1),
    );
    show = addPanel(target, 'Identity checks');
  },
};

export default example;
