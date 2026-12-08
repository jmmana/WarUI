import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A23-F05',
  'Scroll-end for paging',
  'Scroll to the bottom to load more.',
  {
    options: numbered,
    props: { hasMore: true },
    events: ['war-scroll-end'],
    setup: (el) =>
      el.addEventListener('war-scroll-end', () => {
        const rows = el.options as string[];
        el.options = rows.concat(
          Array.from({ length: 50 }, (_, i) => `Item ${rows.length + i + 1}`),
        );
        el.hasMore = rows.length < 150;
      }),
  },
);
