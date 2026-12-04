import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample(
  'PROG-A01-F02',
  'Indeterminate mode',
  'Unknown progress animates, omits the current accessible value and respects reduced motion.',
  [
    { name: 'indeterminate', label: 'Indeterminate', type: 'checkbox', default: true },
  ],
  [['indeterminate', true]],
  {
    attributes: () => [],
    props: (values) => ({ indeterminate: Boolean(values.indeterminate) }),
  },
);
