import { selectDemo, cities, later } from '../../lib/select-demo-kit.js';

const log: string[] = [];
const adapter = {
  load({ query, signal }: { query: string; signal: AbortSignal }) {
    log.push(`load("${query}")`);
    signal.addEventListener('abort', () => log.push(`abort("${query}")`));
    const rows = cities.filter((c) =>
      c.toLowerCase().includes(query.toLowerCase()),
    );
    return later({ rows }, 500, signal);
  },
  map: (raw: unknown) => (raw as { rows: string[] }).rows,
};

export default selectDemo(
  'SELE-A04-F21',
  'Custom Data Adapter Interface',
  'One object wraps the backend: load() fetches and map() shapes the answer. The server here is simulated.',
  {
    attributes: [
      ['label', 'City'],
      ['searchable', true],
    ],
    options: [],
    props: { dataAdapter: adapter },
    events: ['war-load'],
    state: () => `network log: ${log.join(', ') || 'empty'}`,
    actions: {
      'Show log': () => undefined,
      'Clear log': () => (log.length = 0),
    },
  },
);
