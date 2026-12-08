import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F21',
  'Imperative value API',
  'Drive the value from code.',
  {
    actions: {
      'setValue cherry': (e) => e.setValue('cherry'),
      clear: (e) => e.clear(),
      reset: (e) => e.reset(),
    },
    events: ['war-change'],
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
