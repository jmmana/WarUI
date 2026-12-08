import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F09',
  'Loading state',
  'The loading property marks the control busy.',
  {
    actions: {
      'Toggle loading': (e) => {
        e.loading = !e.loading;
      },
    },
  },
);
