import { selectDemo, cities, later } from '../../lib/select-demo-kit.js';

let fail = false;

const load = (query: string, context: { signal: AbortSignal }) =>
  later(null, 1200, context.signal).then(() => {
    if (fail) throw new Error('offline');
    return cities.filter((c) => c.toLowerCase().includes(query.toLowerCase()));
  });

export default selectDemo(
  'SELE-A05-F16',
  'Remote / Async Search with Cancellation',
  'Fast typing cancels older requests and shows only the newest results.',
  {
    attributes: [
      ['label', 'City'],
      ['searchable', true],
    ],
    props: { loader: load, searchDebounce: 300, minQueryLength: 2 },
    actions: {
      'toggle failure': (el) => {
        fail = !fail;
        el.reload();
      },
      open: (el) => el.show(),
    },
    events: ['war-load-start', 'war-load', 'war-load-error'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
