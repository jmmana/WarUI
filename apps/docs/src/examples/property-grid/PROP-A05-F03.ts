import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
  addButton,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F03',
  title: 'Categorized view',
  description:
    'setSortMode("categorized") groups the rows under headings in the order the categories first appear.',
  expectedBehavior:
    'One heading for each category, rows as declared inside, and a closed category stays closed after another mode.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources("await grid.setSortMode('categorized');"),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      toolbar: true,
      descriptors: [
        { key: 'width', category: 'Size' },
        { key: 'color', category: 'Look' },
        { key: 'height', category: 'Size' },
        { key: 'border', category: 'Look' },
      ],
      value: { width: 1, color: 'red', height: 2, border: 3 },
    });
    for (const mode of ['categorized', 'declaration'] as const)
      addButton(target, mode, () => grid.setSortMode(mode));
    await grid.setSortMode('categorized');
  },
};

export default example;
