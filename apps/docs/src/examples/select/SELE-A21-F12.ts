import { selectDemo, plain, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A21-F12',
  'Selection limit',
  'After three choices the rest are disabled.',
  {
    options: plain,
    attributes: [multi],
    props: { maxSelected: 3 },
    actions: {
      'add all': (el) => (el.selectAllOptions as () => void).call(el),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
