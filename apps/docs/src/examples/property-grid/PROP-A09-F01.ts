import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A09-F01',
  title: 'Nested objects and arrays',
  description:
    'Objects open into rows of their own; arrays add, remove and move their items.',
  expectedBehavior:
    'Open Margins or Tags. With the keyboard: Right opens, + adds, Delete removes, Alt+Up and Alt+Down move.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.value = { margins: { top: 8, bottom: 8 }, tags: ['draft', 'internal'] };\nawait grid.expandAll();",
  ),
  async render(target) {
    await renderPropertyGrid(target, {
      value: {
        margins: { top: 8, bottom: 8 },
        tags: ['draft', 'internal'],
      },
    });
  },
};

export default example;
