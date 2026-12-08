import { selectDemo } from '../../lib/select-demo-kit.js';

const carriers = ['DHL', 'Express', 'Post'];

export default selectDemo(
  'SELE-A21-F22',
  'Stale selection handling',
  'When Express stops applying, keep, remove or flag it.',
  {
    options: carriers,
    props: { value: 'Express' },
    actions: {
      flag: (el) => (el.staleSelectionPolicy = 'flag'),
      remove: (el) => (el.staleSelectionPolicy = 'remove'),
      'too heavy': (el) =>
        (el.setOptionDisabled as (v: unknown, d: boolean) => void).call(
          el,
          'Express',
          true,
        ),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
