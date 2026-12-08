import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F20',
  'Disabled and read-only',
  'Neither opens, even from code.',
  {
    actions: {
      'Toggle disabled': (e) => {
        e.disabled = !e.disabled;
      },
      'Toggle readonly': (e) => {
        e.readonly = !e.readonly;
      },
      'show()': (e) => e.show(),
    },
    state: (e) =>
      `disabled: ${String(e.disabled)}, readonly: ${String(e.readonly)}`,
  },
);
