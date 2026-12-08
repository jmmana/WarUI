import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F06',
  'Count summary in the trigger',
  'Above the threshold the chips give way to a count in the trigger.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: {
      summaryThreshold: 3,
      value: ['Metric 1', 'Metric 2', 'Metric 3'],
    },
    actions: {
      'threshold 3': (el) => (el.summaryThreshold = 3),
      'threshold 1': (el) => (el.summaryThreshold = 1),
      'always summary': (el) => (el.tagDisplay = 'summary'),
      chips: (el) => {
        el.tagDisplay = 'chips';
        el.summaryThreshold = 0;
      },
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
