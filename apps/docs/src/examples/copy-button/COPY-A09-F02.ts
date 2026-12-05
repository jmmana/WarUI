import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F02',
    title: 'Large data sets',
    description:
      'Handles very large datasets via uniform sampling, head-tail summarisation or windowing, marking what was hidden.',
    expectedBehavior:
      'Pick a dataset size and reduction method, then click Copy: copying stays fast and an accessible summary reports how many items were hidden.',
    controls: [
      { name: 'size', label: 'Dataset points', type: 'number', default: 5000, min: 10, max: 100000 },
      { name: 'maxPoints', label: 'Max points', type: 'number', default: 50, min: 5, max: 500 },
      choice('method', 'Method', 'uniform', ['none', 'uniform', 'head-tail', 'window']),
    ],
    render(target, state) {
      const count = Math.max(1, Number(state.size) || 5000);
      const maxPoints = Math.max(1, Number(state.maxPoints) || 50);
      const method = String(state.method);
      const el = copyButton(target, `Copy ${count} points`, [
        ['max-points', String(maxPoints)],
        ['sampling', method],
      ]);
      el.values = Array.from({ length: count }, (_, i) => `point-${i + 1}`);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy dataset', [
      ['max-points', '50'],
      ['sampling', 'uniform'],
    ]),
);
