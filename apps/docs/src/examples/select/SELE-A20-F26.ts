import { selectDemo, many } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A20-F26',
  'Sorting at scale with virtualisation',
  'Ten thousand rows are sorted once and cached until an input changes.',
  {
    options: many,
    attributes: [['virtual', true]],
    props: { sort: 'desc' },
    actions: {
      reopen: (el) => {
        el.show();
        el.hide();
        el.show();
      },
      reverse: (el) => (el.sort = el.sort === 'desc' ? 'asc' : 'desc'),
    },
    state: (el) =>
      `sorts: ${String(el.sortRuns)}, last took ${Number(el.sortDuration).toFixed(1)} ms`,
  },
);
