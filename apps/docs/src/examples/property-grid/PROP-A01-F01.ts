import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F01',
  title: 'Bind a plain object',
  description:
    'One row per property, with an editor chosen from the value: text, number, checkbox, colour, date or multiline.',
  expectedBehavior:
    'Edits change grid.value; the object you gave is not touched. The line below shows each change.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.value = { title: 'Dashboard', width: 640, visible: true, accent: '#336699' };",
  ),
  async render(target) {
    await renderPropertyGrid(target, {
      value: {
        title: 'Dashboard',
        width: 640,
        visible: true,
        accent: '#336699',
        published: '2026-03-01',
        notes: 'First line\nSecond line',
      },
    });
  },
};

export default example;
