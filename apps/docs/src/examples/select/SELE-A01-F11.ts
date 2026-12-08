import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F11',
  'Value outside the options',
  'An unknown value stays visible and is flagged as unresolved.',
  {
    props: { value: 'kiwi' },
    actions: {
      'Add Kiwi to options': (e) => {
        e.options = [{ value: 'kiwi', label: 'Kiwi' }];
      },
    },
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
