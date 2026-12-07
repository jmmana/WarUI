import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A02-F11',
    title: 'Sticky placement',
    description: 'The trail can stay at the top of a scrolling box.',
    expectedBehavior:
      'Scroll the box: the trail stays at the top with a shadow.',
    controls: [
      { name: 'sticky', label: 'Sticky', type: 'checkbox', default: true },
      {
        name: 'offset',
        label: 'Offset (px)',
        type: 'number',
        default: 0,
        min: 0,
        max: 48,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'sticky, stickyOffset',
        description: 'The trail can stay at the top of a scrolling box.',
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
    trail.sticky = values.sticky === true;
    trail.stickyOffset = `${Number(values.offset)}px`;
    queueMicrotask(() => {
      const box = document.createElement('div');
      box.style.cssText =
        'block-size:6rem;overflow:auto;border:1px dashed currentColor';
      trail.replaceWith(box);
      const filler = document.createElement('div');
      filler.style.blockSize = '20rem';
      filler.textContent = 'Scroll this box';
      box.append(trail, filler);
    });
  },
);
