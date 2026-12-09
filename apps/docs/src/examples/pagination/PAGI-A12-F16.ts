import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A12-F16',
  title: 'Offline-friendly navigation with cached pages',
  description: 'Visited pages are served from cache while offline.',
  expected: 'Visit page 2, go offline, return to it.',
  attributes: [
    ['total-items', '95'],
    ['cache', true],
  ],
  events: ['war-cache-hit', 'war-loaded', 'war-load-error'],
  setup({ element, log, button }) {
    let online = true;
    element.dataSource = async () => {
      if (!online) throw new Error('offline');
      return { items: [], total: 95 };
    };
    button('Toggle offline', () => {
      online = !online;
      log(online ? 'online' : 'offline');
    });
  },
});
