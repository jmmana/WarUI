import { selectDemo, cities, later } from '../../lib/select-demo-kit.js';

let fail = false;

const load = (query: string, context: { signal: AbortSignal }) =>
  later(null, 1200, context.signal).then(() => {
    if (fail) throw new Error('offline');
    return cities.filter((c) => c.toLowerCase().includes(query.toLowerCase()));
  });

export default selectDemo(
  'SELE-A04-F18',
  'Promise / Async Function Source',
  'An async source: the preset value survives loading and failures, with retry.',
  {
    attributes: [['label', 'City']],
    props: { loader: load, value: 'Boston' },
    actions: {
      'toggle failure': (el) => {
        fail = !fail;
        el.reload();
      },
      open: (el) => el.show(),
    },
    events: ['war-load', 'war-load-error'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
