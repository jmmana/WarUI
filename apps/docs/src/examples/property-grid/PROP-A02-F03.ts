import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F03',
  title: 'Descriptors and categories',
  description:
    'Descriptors add labels, categories, descriptions, lists of options and read-only or conditional rows.',
  expectedBehavior:
    'Categories collapse. Port appears only while Secure is off, and the panel below explains the active row.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: propertyGridSources(
    "grid.descriptors = {\n  mode: { category: 'Server', options: ['development', 'production'] },\n  port: { category: 'Server', visibleWhen: (o) => !o.secure },\n};\ngrid.value = { id: 'srv-1', mode: 'development', secure: false, port: 8080 };",
  ),
  async render(target) {
    await renderPropertyGrid(target, {
      descriptors: {
        id: { label: 'Identifier', readOnly: true },
        mode: {
          category: 'Server',
          options: ['development', 'production'],
          description: 'Production turns verbose logs off.',
        },
        secure: { category: 'Server', description: 'Serve over TLS.' },
        port: {
          category: 'Server',
          visibleWhen: (o) => !(o as { secure: boolean }).secure,
        },
      },
      value: { id: 'srv-1', mode: 'development', secure: false, port: 8080 },
    });
  },
};

export default example;
