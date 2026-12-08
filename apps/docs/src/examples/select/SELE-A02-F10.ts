import { selectDemo, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A02-F10',
  'Disabled and locked options in bulk operations',
  'Select-all skips disabled options; clearing keeps locked ones.',
  {
    attributes: [multi, ['select-all', true], ['clearable', true]],
    options: [
      { value: 'salt', label: 'Salt (locked)', locked: true },
      { value: 'msg', label: 'MSG (disabled)', disabled: true },
      { value: 'pepper', label: 'Pepper' },
    ],
    props: { value: ['salt'] },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
    actions: { Clear: (el) => el.clear() },
  },
);
