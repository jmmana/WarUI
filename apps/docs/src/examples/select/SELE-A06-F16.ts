import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F16',
  'Preset remote value',
  'resolveValue fetches the label of value 42.',
  {
    options: [],
    props: {
      value: 42,
      resolveValue: () =>
        later({ value: 42, label: 'Order #42 (resolved)' }, 800),
      loader: () => later([], 400),
    },
  },
);
