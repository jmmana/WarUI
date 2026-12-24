import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
  addButton,
  addPanel,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F24',
  title: 'Adding and removing properties',
  description:
    'addProperty() and removeProperty() change the edited object; the new row lands where the sort puts it.',
  expectedBehavior:
    'The added row is highlighted and announced, the others keep their order, and a category left empty goes away.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "await grid.addProperty('depth', 3, { category: 'Size' });\\nawait grid.removeProperty('depth');",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    let count = 0;
    const grid = await renderPropertyGrid(
      target,
      {
        sortMode: 'alphabetical',
        value: { width: 1, height: 2 },
        descriptors: {
          width: { category: 'Size' },
          height: { category: 'Size' },
        },
      },
      {
        'war-properties-change': (event) =>
          show(JSON.stringify((event as CustomEvent).detail)),
      },
    );
    show = addPanel(target, 'Events', true);
    addButton(target, 'Add a property', async () => {
      count++;
      await grid.addProperty(`extra${count}`, count, { category: 'Extra' });
    });
    addButton(target, 'Add two at once', () =>
      Promise.all([
        grid.addProperty('depth', 3, { category: 'Size' }),
        grid.addProperty('color', 'red'),
      ]),
    );
    addButton(target, 'Remove the last added', async () => {
      if (count) await grid.removeProperty(`extra${count--}`);
    });
  },
};

export default example;
