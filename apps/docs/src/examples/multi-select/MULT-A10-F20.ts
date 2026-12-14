import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const known = new Map([
  ['u1', 'Ada Lovelace'],
  ['u2', 'Alan Turing'],
]);

export default warMultiSelectExample(
  'MULT-A10-F20',
  'Unresolved and Failed Chip States',
  'resolveValues looks up selected ids; missing ones are kept, flagged or dropped and failures can be retried.',
  [],
  {
    setup: (f) => {
      f.unresolvedStrategy = 'flag';
      f.resolveValues = (ids) =>
        Promise.resolve(
          ids
            .filter((id) => known.has(String(id)))
            .map((id) => ({ value: id, label: known.get(String(id)) ?? '' })),
        );
      f.value = ['u1', 'u9'];
    },
    actions: [
      [
        'Retry resolve',
        async (f) => {
          const res = await f.retryResolve();
          return { unresolved: [...res] };
        },
      ],
      [
        'Drop missing',
        async (f) => {
          f.unresolvedStrategy = 'drop';
          await f.retryResolve();
          return { value: f.value };
        },
      ],
    ],
  },
);
