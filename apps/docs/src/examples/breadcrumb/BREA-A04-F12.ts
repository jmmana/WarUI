import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A04-F12',
    title: 'Hash and section targets',
    description:
      'The trail follows the page sections and scrolls to a section on click.',
    expectedBehavior:
      'Scrolling updates the last crumb and clicking scrolls to the section.',
    controls: [
      {
        name: 'offset',
        label: 'Offset (px)',
        type: 'number',
        default: 8,
        min: 0,
        max: 80,
      },
      {
        name: 'behavior',
        label: 'Scroll behavior',
        type: 'select',
        default: 'smooth',
        options: [
          { value: 'auto', label: 'auto' },
          { value: 'smooth', label: 'smooth' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'sectionTrail, scrollOffset',
        description:
          'The trail follows the page sections and scrolls to a section on click.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Products', href: '#products' },
      { label: 'Footwear', href: '#footwear' },
      { label: 'Trail shoes' },
    ];
    trail.items = [
      { label: 'Intro', href: '#sec-intro' },
      { label: 'Setup', href: '#sec-setup' },
      { label: 'Usage', href: '#sec-usage' },
    ];
    trail.sectionTrail = true;
    trail.scrollOffset = Number(values.offset);
    trail.scrollBehavior = String(values.behavior) as 'auto';
    queueMicrotask(() => {
      const box = document.createElement('div');
      box.style.cssText =
        'block-size:9rem;overflow:auto;border:1px dashed currentColor;position:relative';
      trail.replaceWith(box);
      trail.style.cssText =
        'position:sticky;inset-block-start:0;background:Canvas;display:block';
      box.append(trail);
      for (const [id, title] of [
        ['sec-intro', 'Intro'],
        ['sec-setup', 'Setup'],
        ['sec-usage', 'Usage'],
      ] as const) {
        const section = document.createElement('section');
        section.id = id;
        section.style.minBlockSize = '8rem';
        section.textContent = `${title} section`;
        box.append(section);
      }
      trail.scrollContainer = box;
    });
  },
);
