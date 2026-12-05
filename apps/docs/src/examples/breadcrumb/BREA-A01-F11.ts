import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A01-F11',
    title: 'Custom templates',
    description: 'Change item content while preserving native link behavior.',
    expectedBehavior:
      'Toggle the template to add item numbers and emphasize the current step.',
    controls: [
      {
        name: 'template',
        label: 'Custom template',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'itemTemplate, slot',
        description:
          'Change item content while preserving native link behavior.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Guides' }],
  (trail, values) => {
    trail.items = [{ label: 'Home', href: '#home' }, { label: 'Guides' }];
    if (values.template)
      trail.itemTemplate = (item, index, { current }) => {
        const label = trail.ownerDocument.createElement(
          current ? 'strong' : 'span',
        );
        label.textContent = `${index + 1}. ${item.label}`;
        return label;
      };
  },
);
