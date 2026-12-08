import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F06',
  'Race safety',
  'Type quickly: the slower first answer is cancelled.',
  {
    attributes: [['searchable', true]],
    options: [],
    props: {
      loader: (q: string, c: { signal: AbortSignal }) =>
        later([`result for "${q}"`], q.length < 2 ? 2000 : 200, c.signal),
    },
    events: ['war-load'],
  },
);
