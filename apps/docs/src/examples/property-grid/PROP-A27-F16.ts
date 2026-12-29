import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F16',
  title: 'Scroll a property into view',
  description: 'Scroll to a row without moving the focus.',
  expectedBehavior:
    'The row lands where asked; nearest does not move a row in view.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'path', label: 'Path', type: 'text', default: 'property150' },
    {
      name: 'align',
      label: 'align',
      type: 'select',
      default: 'center',
      options: ['start', 'center', 'end', 'nearest'],
    },
    {
      name: 'behavior',
      label: 'behavior',
      type: 'select',
      default: 'smooth',
      options: ['smooth', 'instant'],
    },
  ],
  sources: apiSources(
    "await api.scrollIntoView('property150', {\n  align: 'center',\n  behavior: 'smooth',\n});\napi.scrollToTop();",
  ),
  async render(target, values) {
    const value = Object.fromEntries(
      Array.from({ length: 300 }, (_, i) => [`property${i}`, i]),
    );
    const { api } = await renderApiGrid(
      target,
      {},
      { value, descriptors: {}, virtualization: true },
    );
    addButton(target, 'Scroll', () =>
      api.scrollIntoView(String(values['path']), {
        align: String(values['align']) as 'center',
        behavior: String(values['behavior']) as 'smooth',
      }),
    );
    addButton(target, 'Top', api.scrollToTop);
  },
};

export default example;
