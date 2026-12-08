import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F08',
  'Accessor functions',
  'Label and value are computed with functions.',
  {
    options: [
      { id: 7, first: 'Ada', last: 'Lovelace' },
      { id: 8, first: 'Alan', last: 'Turing' },
    ],
    props: {
      optionValue: (o: { id: number }) => o.id,
      optionLabel: (o: { first: string; last: string }) =>
        `${o.first} ${o.last}`,
    },
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
