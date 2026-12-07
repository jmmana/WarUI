import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A10-F11',
    title: 'Controlled and uncontrolled state',
    description: 'Expansion is uncontrolled or fully driven by the parent.',
    expectedBehavior:
      'The output below the trail shows the result of the control.',
    controls: [
      {
        name: 'controlled',
        label: 'Controlled',
        type: 'checkbox',
        default: false,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'expanded, defaultExpanded, onChange',
        description: 'Expansion is uncontrolled or fully driven by the parent.',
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
    trail.controlled = values.controlled === true;
    trail.defaultExpanded = true;
    trail.onChange = (v) =>
      show(() => `onChange(${v}) expanded=${trail.expanded}`);
    show(() => `controlled=${trail.controlled} expanded=${trail.expanded}`);
  },
);
