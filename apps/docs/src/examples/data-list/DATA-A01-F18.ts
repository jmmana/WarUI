import { check } from '../../lib/element-example.js';
import { datalistExample } from '../../lib/data-list-example.js';

const filters = ['open', 'closed'];

export default datalistExample({
  id: 'DATA-A01-F18',
  title: 'Response caching and request deduplication',
  expected:
    'Revisiting a filter shows data instantly (hit). With stale-while-revalidate a small refreshing indicator shows while fresh data arrives. Invalidating forces a miss on the next request.',
  controls: [
    check('cache', 'Cache enabled', true),
    { name: 'ttl', label: 'TTL (ms)', type: 'number', default: 30000 },
    check('swr', 'Stale while revalidate', true),
  ],
  setup(list, values, log, button) {
    let calls = 0;
    let hits = 0;
    list.itemKey = 'id';
    list.textField = 'title';
    list.cache = values.cache
      ? { ttl: Number(values.ttl), staleWhileRevalidate: !!values.swr }
      : undefined;
    list.dataProvider = async (request) => {
      calls++;
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const name = String(request.filter ?? filters[0]);
      return {
        items: Array.from({ length: 5 }, (_, id) => ({
          id,
          title: `${name} ticket ${id + 1} (load ${calls})`,
        })),
        total: 5,
      };
    };
    list.addEventListener('cacheHit', () => {
      hits++;
      log(`hit ${hits}, network calls ${calls}`);
    });
    let index = 0;
    button('Switch filter', () => {
      index = (index + 1) % filters.length;
      list.filter = filters[index];
    });
    button('Invalidate cache', () => {
      log(`${list.invalidateCache()} entries invalidated`);
    });
  },
});
