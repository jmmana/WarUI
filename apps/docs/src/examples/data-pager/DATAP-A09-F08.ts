import {
  choice,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F08',
    title: 'Empty, loading and invalid data states',
    description: 'Each data state has its own content.',
    expectedBehavior: 'Each state shows its content.',
    controls: [
      choice('state', 'State', 'invalid', [
        'invalid',
        'empty',
        'loading',
        'ready',
      ]),
    ],
    render(target, values) {
      const state = String(values.state);
      const total = state === 'invalid' ? '-5' : state === 'empty' ? '0' : '95';
      const { pager } = dataPager(target, [['total', total]]);
      pager.loading = state === 'loading';
    },
  },
  (frame) => dataPagerSource(frame, [['total', '0']]),
);
