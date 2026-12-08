import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F10',
  'Select-all with a maximum selection limit',
  'With a limit, select-all fills up to it or is disabled with the reason.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: {
      selectAll: true,
      selectAllControl: 'button',
      maxSelected: 4,
      value: ['Metric 5'],
    },
    actions: {
      fill: (el) => (el.selectAllOverflow = 'fill'),
      disable: (el) => (el.selectAllOverflow = 'disable'),
      reset: (el) => el.setValue(['Metric 5']),
    },
    events: ['war-limit-reached'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
