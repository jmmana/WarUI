import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F05',
  'Selected-count indicator in panel',
  'How many are chosen, as a count, N of M or your own text.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: {
      showSelectedCount: true,
      selectedCountFormat: 'of',
      actionsPosition: 'footer',
      value: ['Metric 1', 'Metric 2', 'Metric 3'],
    },
    actions: {
      'N selected': (el) => (el.selectedCountFormat = 'selected'),
      'N of M': (el) => (el.selectedCountFormat = 'of'),
      custom: (el) =>
        (el.selectedCountFormat = (c: { selected: number; total: number }) =>
          `${c.total - c.selected} left`),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
