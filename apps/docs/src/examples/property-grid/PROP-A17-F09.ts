import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A17-F09',
  title: 'Density, name width and keyboard',
  description:
    'Compact rows and a name column resized by dragging the divider or with its arrow keys.',
  expectedBehavior:
    'One Tab stop for the rows: arrows move, Enter edits, Escape leaves, letters jump to a property.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'compact', label: 'Compact', type: 'checkbox', default: true },
    {
      name: 'width',
      label: 'Name width (%)',
      type: 'number',
      default: 30,
      min: 20,
      max: 75,
    },
  ],
  sources: propertyGridSources(
    "grid.density = 'compact';\ngrid.nameWidth = 30;",
    ' density="compact" name-width="30"',
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      density: values.compact ? 'compact' : 'comfortable',
      nameWidth: Number(values.width),
      value: { left: 0, top: 0, width: 320, height: 200, locked: false },
    });
  },
};

export default example;
