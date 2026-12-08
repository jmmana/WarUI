import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F12',
  'Manual reload',
  'reload() drops the cache.',
  {
    attributes: [['cache-results', true]],
    options: [],
    props: {
      loader: (() => {
        let n = 0;
        return () => later([`response #${++n}`], 300);
      })(),
    },
    actions: {
      reload: (e) => {
        e.show();
        e.reload();
      },
    },
  },
);
