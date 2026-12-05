import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A01-F07',
    title: 'Disabled steps',
    description: 'Keep an unavailable section in the reading order.',
    expectedBehavior:
      'Turn off Disabled to restore the link. The reason is shown while disabled.',
    controls: [
      { name: 'disabled', label: 'Disabled', type: 'checkbox', default: true },
      {
        name: 'reason',
        label: 'Reason',
        type: 'text',
        default: 'Access required',
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'disabled, disabledReason',
        description: 'Keep an unavailable section in the reading order.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Guides' }],
  (trail, values) => {
    trail.items = [
      {
        label: 'Admin',
        href: '#admin',
        disabled: values.disabled === true,
        disabledReason: String(values.reason),
      },
      { label: 'Users' },
    ];
  },
);
