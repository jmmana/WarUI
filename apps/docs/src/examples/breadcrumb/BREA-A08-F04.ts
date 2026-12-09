import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A08-F04',
    title: 'Density presets',
    description: 'Compact, normal and spacious presets set density tokens.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'density',
        label: 'Density',
        type: 'select',
        default: 'normal',
        options: [
          { value: 'compact', label: 'compact' },
          { value: 'normal', label: 'normal' },
          { value: 'spacious', label: 'spacious' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'density, --war-breadcrumb-density-*',
        description: 'Compact, normal and spacious presets set density tokens.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home', id: 'home' },
      { label: 'Shop', href: '#shop', id: 'shop' },
      { label: 'Shoes' },
    ];
    const out = document.createElement('output');
    out.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    queueMicrotask(() => trail.after(out));
    const show = (text: () => string) =>
      void trail.updateComplete.then(() => {
        out.textContent = `Inspector\n${text()}`;
      });
    trail.density = String(values.density) as 'normal';
    show(() => `gap=${trail.getToken('density-gap')}`);
  },
);
