import { breadcrumbExample } from '../../lib/breadcrumb-example.js';

export default breadcrumbExample(
  {
    featureId: 'BREA-A06-F11',
    title: 'Permission-aware items',
    description: 'Items the role may not open disappear, dim or become text.',
    expectedBehavior:
      'Items disappear, dim or turn into text according to the role.',
    controls: [
      {
        name: 'role',
        label: 'Role',
        type: 'select',
        default: 'viewer',
        options: [
          { value: 'viewer', label: 'viewer' },
          { value: 'editor', label: 'editor' },
          { value: 'admin', label: 'admin' },
        ],
      },
      {
        name: 'policy',
        label: 'Policy',
        type: 'select',
        default: 'hide',
        options: [
          { value: 'hide', label: 'hide' },
          { value: 'dim', label: 'dim' },
          { value: 'text', label: 'text' },
        ],
      },
    ],
    api: [
      {
        kind: 'property',
        name: 'permission, canAccess, deniedPolicy',
        description:
          'Items the role may not open disappear, dim or become text.',
      },
    ],
  },
  [{ label: 'Home', href: '#home' }, { label: 'Docs' }],
  (trail, values) => {
    trail.items = [
      { label: 'Home', href: '#home' },
      { label: 'Billing', href: '#billing', permission: 'admin' },
      { label: 'Reports', href: '#reports', permission: 'edit' },
      { label: 'Q4' },
    ];
    const grants: Record<string, string[]> = {
      viewer: [],
      editor: ['edit'],
      admin: ['edit', 'admin'],
    };
    trail.canAccess = (permission) =>
      (grants[String(values.role)] ?? []).includes(permission);
    trail.deniedPolicy = String(values.policy) as 'hide';
  },
);
