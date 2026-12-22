import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A06-F01',
  title: 'Search and sort',
  description:
    'The toolbar filters by name, value or description, keeping the parents of what matches, and sorts.',
  expectedBehavior:
    'Type "host" in the search box: only the matching branch stays. A↓ switches to alphabetical order.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [{ name: 'search', label: 'Search', type: 'text', default: '' }],
  sources: propertyGridSources(
    "grid.toolbar = true;\ngrid.value = { title: 'Site', server: { host: 'alpha', port: 80 }, cache: true };",
    ' toolbar',
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      toolbar: true,
      search: String(values.search),
      value: {
        title: 'Site',
        server: { host: 'alpha', port: 80 },
        cache: true,
      },
    });
  },
};

export default example;
