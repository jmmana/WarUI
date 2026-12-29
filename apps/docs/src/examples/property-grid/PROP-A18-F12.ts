import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A18-F12',
  title: 'Learn more links',
  description:
    'A property names its documentation, or a builder makes the address from its id.',
  expectedBehavior:
    'Focus each row: the panel ends with a link named after the property, or none.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'builder',
      label: 'help.docUrlBuilder',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'label',
      label: 'help.learnMoreLabel',
      type: 'text',
      default: 'Learn more',
    },
  ],
  sources: propertyGridSources(
    "grid.help = { docUrlBuilder: ({ id }) => `/docs/${id}` };\ngrid.descriptors = { retry: { docUrl: '/docs/retry-policy' } };",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      help: {
        learnMoreLabel: String(values['label'] ?? 'Learn more'),
        ...(values['builder'] !== false && {
          docUrlBuilder: ({ id }: { id: string }) => `/docs/${id}`,
        }),
      },
      descriptors: {
        retry: {
          description: 'How failed calls are tried again.',
          docUrl: '/docs/retry-policy',
        },
        timeout: { description: 'How long a call may take.' },
      },
      value: { retry: 3, timeout: 30 },
    });
    await grid.focusProperty('retry');
  },
};

export default example;
