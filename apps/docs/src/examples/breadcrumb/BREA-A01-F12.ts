import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A01-F12',
    title: 'Asynchronous labels',
    description: 'Display placeholders while resolving names by ID.',
    expectedBehavior:
      'Adjust the latency or simulate a failure to see the ID fallback.',
    controls: [
      {
        name: 'latency',
        label: 'Latency in milliseconds',
        type: 'number',
        default: 500,
        min: 0,
        max: 2000,
      },
      {
        name: 'failure',
        label: 'Simulate failure',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'labelResolver, placeholder',
        description: 'Display placeholders while resolving names by ID.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Guides' }],
  (trail, values) => {
    trail.items = [{ id: 'DOC-21', label: 'DOC-21' }];
    trail.placeholder = 'Loading…';
    trail.labelResolver = async () => {
      await new Promise<void>((resolve) =>
        setTimeout(resolve, Number(values.latency)),
      );
      if (values.failure) throw new Error('Example failure');
      return 'Installation guide';
    };
  },
);
