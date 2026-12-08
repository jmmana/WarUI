import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F09',
    title: 'Wrapping and multi-line',
    description:
      'Steps flow onto new lines or stay on one line in a narrow box.',
    expectedBehavior:
      'Steps wrap with wrapping on and scroll in one line with it off.',
    controls: [
      { name: 'wrap', label: 'Wrap', type: 'checkbox', default: true },
      {
        name: 'width',
        label: 'Box width (px)',
        type: 'number',
        default: 260,
        min: 120,
        max: 520,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'wrap, lineGap',
        description:
          'Steps flow onto new lines or stay on one line in a narrow box.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', shortLabel: 'Home', href: '#home', icon: '⌂' },
      { label: 'Documentation', shortLabel: 'Docs', href: '#docs' },
      {
        label: 'Getting started with the component library',
        shortLabel: 'Start',
        href: '#start',
      },
    ];
    trail.wrap = values.wrap === true;
    trail.lineGap = '0.5rem';
    trail.style.display = 'block';
    trail.style.inlineSize = `${Number(values.width)}px`;
  },
);
