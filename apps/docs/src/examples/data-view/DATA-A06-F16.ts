import { dataviewExample } from '../../lib/data-view-example.js';
import { check, choice } from '../../lib/element-example.js';

export default dataviewExample({
  id: 'DATA-A06-F16',
  title: 'Prefetching and overscan tuning',
  expected:
    'Upcoming pages are requested ahead of the user, capped by maxConcurrent, and aborted when the scroll direction reverses. With velocityAware a fast scroll asks further ahead. The readout lists the latest requests.',
  controls: [
    choice('pages', 'Prefetch pages', '2', ['0', '1', '2', '4']),
    choice('concurrent', 'Max concurrent', '2', ['1', '2', '4']),
    check('velocity', 'Velocity aware', false),
    check('slow', 'Slow network', true),
    choice('strategy', 'Overscan', 'directional', ['fixed', 'directional']),
  ],
  attributes: () => [['layout', 'list']],
  setup(element, values, log) {
    element.fieldMap = { title: 'name' };
    element.keyField = 'id';
    element.virtualization = {
      enabled: true,
      itemHeight: 40,
      overscan: 6,
      overscanStrategy: values.strategy as 'fixed' | 'directional',
    };
    const lines: string[] = [];
    const note = (line: string) => {
      lines.push(line);
      log(lines.slice(-6).join(', '));
    };
    element.paging = {
      pageSize: 25,
      prefetch: {
        pages: Number(values.pages),
        maxConcurrent: Number(values.concurrent),
        velocityAware: Boolean(values.velocity),
      },
      onPrefetch: ({ pages }) => note(`prefetch ${pages.join(' and ')}`),
      load: ({ page, pageSize }, signal) =>
        new Promise((resolve) => {
          note(`request ${page}`);
          signal.addEventListener('abort', () => note(`aborted ${page}`));
          const answer = {
            total: 5000,
            items: Array.from({ length: pageSize }, (_, i) => ({
              id: (page - 1) * pageSize + i,
              name: `Item ${(page - 1) * pageSize + i + 1}`,
            })),
          };
          setTimeout(() => resolve(answer), values.slow ? 1500 : 0);
        }),
    };
    queueMicrotask(() => element.prefetch(1));
  },
});
