import { selectDemo, later } from '../../lib/select-demo-kit.js';

let version = 0;

export default selectDemo(
  'SELE-A06-F19',
  'Stale-while-revalidate',
  'Reopen after two seconds: the old list shows, then refreshes.',
  {
    options: [],
    props: {
      cacheResults: true,
      staleAfter: 2000,
      loader: () => later([`Result v${++version}`], 800),
    },
    events: ['war-request'],
  },
);
