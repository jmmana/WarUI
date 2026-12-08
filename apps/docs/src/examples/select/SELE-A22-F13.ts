import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F13',
  'Apply/Cancel confirmation mode',
  'Choices wait for Done; Cancel drops them and no change is reported before.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: { confirmSelection: true, value: ['Metric 1'] },
    actions: {
      'rename buttons': (el) =>
        (el.messages = { done: 'Apply', cancel: 'Discard' }),
    },
    events: ['war-change', 'war-apply', 'war-cancel'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
