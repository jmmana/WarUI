import {
  choice,
  mountDivider,
  reliabilityExample,
} from '../../lib/divider-reliability-example.js';

export default reliabilityExample(
  'DIVI-A09-F08',
  'Empty, loading and invalid data states',
  'Pick a data state. Each one shows designed content that says what to do next, and bad entries never throw.',
  'emptyContent / loading / invalid',
  'Every state is a status region, so changes are announced politely.',
  [
    choice('state', 'State', 'empty', [
      'ready',
      'empty',
      'loading',
      'invalid',
      'partial',
    ]),
  ],
  (target, { state }) => {
    const items =
      {
        ready: ['A', 'B'],
        empty: [],
        loading: ['A'],
        invalid: ['A'],
        partial: ['A', null, Number.NaN],
      }[String(state)] ?? [];
    mountDivider(target, {
      items: items as never,
      loading: state === 'loading',
      invalid: state === 'invalid',
      emptyContent: 'No sections yet.',
    });
  },
  '<war-divider empty-content="No sections yet." invalid loading></war-divider>',
);
