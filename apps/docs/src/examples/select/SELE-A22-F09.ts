import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const roles = [
  { value: 'owner', label: 'Owner (locked)', locked: true },
  { value: 'root', label: 'Root (disabled)', disabled: true },
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];

export default selectDemo(
  'SELE-A22-F09',
  'Bulk actions respect disabled and locked options',
  'Bulk actions never add disabled options and never remove locked ones.',
  {
    attributes: [multi, ['label', 'Roles']],
    options: roles,
    props: {
      selectAll: true,
      showClearAll: true,
      showSelectedCount: true,
      value: ['owner'],
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
