import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
  addButton,
  addPanel,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F01',
  title: 'Declaration order',
  description:
    'Without sortMode the rows come as they were declared, with no headings, and getSortMode() says declaration.',
  expectedBehavior:
    'Rows follow the descriptors. Shuffling the descriptors shows the new order.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.value = button;\ngrid.getSortMode(); // 'declaration'",
  ),
  async render(target, values) {
    const keys = ['text', 'width', 'enabled', 'color', 'tooltip', 'height'];
    const value = Object.fromEntries(keys.map((key) => [key, key]));
    const grid = await renderPropertyGrid(target, {
      value,
      descriptors: keys.map((key) => ({ key })),
    });
    addButton(target, 'Reverse the descriptors', () => {
      keys.reverse();
      grid.descriptors = keys.map((key) => ({ key }));
    });
    const show = addPanel(target, 'Mode');
    addButton(target, 'getSortMode()', () => show(grid.getSortMode()));
  },
};

export default example;
