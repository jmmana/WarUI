import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
  addButton,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F06',
  title: 'Order of categories',
  description:
    'categoryOrder puts the listed categories first; with categoryMode firstAppearance the others, and any tie, follow the order in which they appear.',
  expectedBehavior:
    'Headings follow the list, which the buttons change. Rows inside a category keep their own order.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.categoryOrder = ['General', 'Layout'];\ngrid.sorting = { categoryMode: 'firstAppearance' };",
  ),
  async render(target, values) {
    const order = ['General', 'Layout', 'Advanced'];
    const grid = await renderPropertyGrid(target, {
      categoryOrder: [...order],
      sorting: { categoryMode: 'firstAppearance' },
      descriptors: [
        { key: 'timeout', category: 'Advanced' },
        { key: 'width', category: 'Layout' },
        { key: 'color', category: 'Appearance' },
        { key: 'name', category: 'General' },
        { key: 'height', category: 'Layout' },
      ],
      value: { timeout: 30, width: 1, color: 'red', name: 'box', height: 2 },
    });
    const move = (name: string, step: number) => {
      const at = order.indexOf(name);
      const to = Math.min(order.length - 1, Math.max(0, at + step));
      order.splice(to, 0, ...order.splice(at, 1));
      grid.categoryOrder = [...order];
    };
    for (const name of order) {
      addButton(target, `Move ${name} up`, () => move(name, -1));
      addButton(target, `Move ${name} down`, () => move(name, 1));
    }
  },
};

export default example;
