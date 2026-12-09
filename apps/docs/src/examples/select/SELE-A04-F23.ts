import { selectDemo, cities, later } from '../../lib/select-demo-kit.js';

let fail = false;

const load = (query: string, context: { signal: AbortSignal }) =>
  later(null, 1200, context.signal).then(() => {
    if (fail) throw new Error('offline');
    return cities.filter((c) => c.toLowerCase().includes(query.toLowerCase()));
  });

export default selectDemo(
  'SELE-A04-F23',
  'Server-Side Filtering Source',
  'The server filters; the chosen value is never lost to a narrower result.',
  {
    attributes: [
      ['label', 'City'],
      ['searchable', true],
    ],
    props: {
      loader: load,
      value: 'Boston',
      searchDebounce: 300,
      minQueryLength: 2,
    },
    events: ['war-load-start', 'war-load'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
