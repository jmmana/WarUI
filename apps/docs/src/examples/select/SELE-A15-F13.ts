import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F13',
  'Disabled and read-only in forms',
  'Disabled submits nothing; read-only submits its value.',
  {
    attributes: [['default-value', 'apple']],
    form: true,
    actions: {
      'Toggle disabled': (e) => {
        e.disabled = !e.disabled;
      },
      'Toggle readonly': (e) => {
        e.readonly = !e.readonly;
      },
    },
  },
);
