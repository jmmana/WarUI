import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F17',
  'Reasons and sources',
  'Choose by mouse, keyboard, clear or code and read reason and source.',
  {
    attributes: [['clearable', true]],
    actions: {
      'setValue from code': (e) => e.setValue('cherry'),
      reset: (e) => e.reset(),
    },
    events: ['war-change'],
  },
);
