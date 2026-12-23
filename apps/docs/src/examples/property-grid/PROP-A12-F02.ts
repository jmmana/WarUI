import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A12-F02',
  title: 'Validation messages',
  description:
    'Required, minimum, maximum, length, pattern and your own validator. An invalid entry is not written.',
  expectedBehavior:
    'Type 5 in Age or clear Name: the message appears under the editor and the value keeps its old state.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.descriptors = {\n  name: { required: true },\n  age: { min: 18, max: 99 },\n  email: { pattern: '.+@.+' },\n};",
  ),
  async render(target) {
    await renderPropertyGrid(target, {
      descriptors: {
        name: { required: true },
        age: { min: 18, max: 99 },
        email: {
          validate: (value) =>
            String(value).includes('@') ? '' : 'Enter an email address',
        },
      },
      value: { name: 'Ana', age: 30, email: 'ana' },
    });
  },
};

export default example;
