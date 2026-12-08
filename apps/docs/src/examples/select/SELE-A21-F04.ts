import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const roles = [
  {
    value: 'admin',
    label: 'Admin',
    disabled: true,
    disabledReason: 'Set by policy',
  },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];

export default selectDemo(
  'SELE-A21-F04',
  'Locked disabled selections',
  'A chosen role that is disabled cannot be removed.',
  {
    options: roles,
    attributes: [multi],
    props: { value: ['admin', 'editor'], lockDisabledSelected: true },
    actions: {
      clear: (el) => el.clear(),
      unlock: (el) => (el.lockDisabledSelected = false),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
