import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A14-F01',
  title: 'Edit several objects at once',
  description:
    'The grid shows the properties all objects share; differing values read as mixed.',
  expectedBehavior:
    'Typing a value writes it into every selected object, and Ctrl+Z restores what each one had.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    'grid.objects = [\n  { width: 120, height: 40, visible: true },\n  { width: 200, height: 40, visible: false },\n];',
  ),
  async render(target) {
    await renderPropertyGrid(target, {
      objects: [
        { width: 120, height: 40, visible: true, label: 'A' },
        { width: 200, height: 40, visible: false },
      ],
    });
  },
};

export default example;
