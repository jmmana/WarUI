import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A16-F01',
  title: 'Changed values, reset and undo',
  description:
    'Changed properties are bold with a dot and have a reset button; the toolbar undoes, redoes and resets all.',
  expectedBehavior:
    'Change a value, reset it, then undo. With the keyboard: Delete resets the row, Ctrl or Cmd+Z undoes.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.toolbar = true;\ngrid.descriptors = { size: { defaultValue: 12 } };\ngrid.value = { size: 14, font: 'Inter' };",
    ' toolbar',
  ),
  async render(target) {
    await renderPropertyGrid(target, {
      toolbar: true,
      descriptors: { size: { defaultValue: 12 } },
      value: { size: 14, font: 'Inter' },
    });
  },
};

export default example;
