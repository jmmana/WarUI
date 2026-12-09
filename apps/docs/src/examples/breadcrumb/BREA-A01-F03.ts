import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A01-F03',
    title: 'Current page',
    description: 'Move the current-page marker along the trail.',
    expectedBehavior:
      'The selected step is marked as current. Turn on its link to navigate to it.',
    controls: [
      {
        name: 'index',
        label: 'Current index',
        type: 'number',
        default: 2,
        min: 0,
        max: 2,
      },
      {
        name: 'link',
        label: 'Link current page',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'current, currentIndex, linkCurrent',
        description: 'Move the current-page marker along the trail.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Guides' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Guides', href: '#guides' },
      { label: 'Installation', href: '#install' },
    ];
    trail.currentIndex = Number(values.index);
    trail.linkCurrent = values.link === true;
  },
);
