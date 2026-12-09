import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F02',
    title: 'Document title sync',
    description: 'The page title follows the trail through a template.',
    expectedBehavior: 'The title preview follows the trail.',
    controls: [
      {
        name: 'template',
        label: 'Template',
        type: 'text',
        default: '{trail} - Store',
      },
      { name: 'separator', label: 'Separator', type: 'text', default: ' < ' },
    ],
    api: [
      {
        kind: 'property',
        name: 'syncTitle, titleTemplate',
        description: 'The page title follows the trail through a template.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Shop', href: '#shop' },
      { label: 'Shoes', href: '#shoes' },
    ];
    const out = document.createElement('output');
    out.style.cssText =
      'display:block;font-family:monospace;font-size:0.8em;white-space:pre-wrap';
    out.textContent = 'Output: empty';
    queueMicrotask(() => trail.after(out));
    trail.titleTemplate = String(values.template);
    trail.titleSeparator = String(values.separator);
    void trail.updateComplete.then(() => {
      out.textContent = `Title: ${trail.getTitle()}`;
    });
  },
);
