import { dataviewExample } from '../../lib/data-view-example.js';
import { choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F15',
  title: 'Bidirectional infinite loading',
  expected:
    'Scrolling up prepends older messages without moving the viewport. New messages follow the output only when the view is at the bottom.',
  controls: [choice('follow', 'Follow output', 'on', ['on', 'off'])],
  attributes: () => [['layout', 'list']],
  setup(element, values) {
    element.fieldMap = { title: 'text' };
    element.keyField = 'id';
    element.virtualization = { enabled: true, itemSize: 48 };
    let oldest = 12000;
    let newest = 12000;
    element.paging = {
      mode: 'infinite',
      direction: 'both',
      startAt: '12000',
      limit: 30,
      followOutput: values.follow === 'on',
      loadCursor: async ({ direction, limit }) => {
        if (direction === 'backward') {
          const start = Math.max(0, oldest - limit);
          const items = Array.from({ length: oldest - start }, (_, i) => ({
            id: start + i,
            text: `Message ${start + i}`,
          }));
          oldest = start;
          return {
            items,
            nextCursor: null,
            prevCursor: start > 0 ? String(start) : null,
          };
        }
        const items = Array.from({ length: limit }, (_, i) => ({
          id: newest + i,
          text: `Message ${newest + i}`,
        }));
        newest += limit;
        return { items, nextCursor: String(newest) };
      },
    };
  },
});
