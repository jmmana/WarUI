import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F16',
  title: 'Order of nested rows',
  description:
    'Nested rows follow sorting.childMode, and descriptor.childSortMode sets it for one object.',
  expectedBehavior:
    'The top rows keep their order while the nested ones are sorted at every depth; open rows stay open.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'children',
      label: 'sorting.childMode',
      type: 'select',
      default: 'inherit',
      options: [
        { value: 'inherit', label: 'inherit' },
        { value: 'alphabetical', label: 'alphabetical' },
        { value: 'declaration', label: 'declaration' },
      ],
    },
    {
      name: 'own',
      label: 'childSortMode of server',
      type: 'select',
      default: 'inherit',
      options: [
        { value: 'inherit', label: 'inherit' },
        { value: 'alphabetical', label: 'alphabetical' },
        { value: 'declaration', label: 'declaration' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.sorting = { childMode: 'alphabetical' };\ngrid.descriptors = { server: { childSortMode: 'declaration' } };",
  ),
  async render(target, values) {
    type Mode = 'inherit' | 'alphabetical' | 'declaration';
    await renderPropertyGrid(target, {
      sorting: { childMode: values['children'] as Mode },
      descriptors: {
        server: {
          expanded: true,
          childSortMode: values['own'] as Mode,
          properties: { tls: { expanded: true } },
        },
      },
      value: {
        server: { port: 443, tls: { version: 3, cipher: 'a' }, host: 'b' },
        name: 'api',
      },
    });
  },
};

export default example;
