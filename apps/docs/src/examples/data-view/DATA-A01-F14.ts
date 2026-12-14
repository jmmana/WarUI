import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';
import { products, wait } from '../../lib/data-view-demo.js';

export default dataviewExample({
  id: 'DATA-A01-F14',
  title: 'Query result caching',
  expected:
    'The first visit to a page loads. Revisits inside the TTL render instantly and report a hit; stale entries render at once while a refresh runs.',
  controls: [
    check('enabled', 'Cache', true),
    choice('ttl', 'TTL (ms)', '30000', ['2000', '30000']),
    check('swr', 'Stale while revalidate', true),
  ],
  setup(element, values, log, button) {
    element.keyField = 'id';
    let revision = 0;
    if (values.enabled === true)
      element.cache = {
        ttl: Number(values.ttl),
        staleWhileRevalidate: values.swr === true,
      };
    element.onCacheHit = (hit) =>
      log(`Cache ${hit.stale ? 'stale hit' : 'hit'}: ${hit.key}`);
    element.data = async ({ signal, query }) => {
      await wait(1200, signal);
      const page = Number(query.page ?? 1);
      return products(5, ++revision).map((row) => ({
        ...row,
        id: page * 100 + row.id,
      }));
    };
    for (const page of [1, 2, 3, 4, 5])
      button(`Page ${page}`, () => {
        element.query = { page };
        void element.load();
      });
    button('invalidateCache()', () => {
      element.invalidateCache();
      log(`Cache keys: ${element.cacheKeys.length}`);
    });
  },
});
