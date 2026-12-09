import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F04',
    title: 'Multiple paths to one page',
    description:
      'A page reachable through two parents follows the arrival path or the canonical one.',
    expectedBehavior:
      'The trail follows the arrival path or the canonical one.',
    controls: [
      {
        name: 'strategy',
        label: 'Strategy',
        type: 'select',
        default: 'arrival',
        options: [
          { value: 'arrival', label: 'arrival' },
          { value: 'canonical', label: 'canonical' },
        ],
      },
      {
        name: 'entry',
        label: 'Entry path',
        type: 'select',
        default: 'news',
        options: [
          { value: 'news', label: 'news' },
          { value: 'shop', label: 'shop' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'paths, pathStrategy, canonical',
        description:
          'A page reachable through two parents follows the arrival path or the canonical one.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.paths = {
      news: [
        { label: 'Home', href: '#home' },
        { label: 'News', href: '#news' },
        { label: 'Trail shoes review' },
      ],
      shop: [
        { label: 'Home', href: '#home' },
        { label: 'Shop', href: '#shop' },
        { label: 'Trail shoes review' },
      ],
    };
    trail.canonical = 'shop';
    trail.pathStrategy = String(values.strategy) as 'arrival';
    trail.entryPath = String(values.entry);
  },
);
