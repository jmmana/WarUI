import { selectDemo, multi } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A21-F15',
  'Exclusive groups inside multi-select',
  'Only one period, any number of metrics.',
  {
    options: [
      { label: 'Period', options: ['Day', 'Week', 'Month'] },
      { label: 'Metrics', options: ['Visits', 'Sales'] },
    ],
    attributes: [multi],
    props: { groupStates: { Period: { exclusive: true } } },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
