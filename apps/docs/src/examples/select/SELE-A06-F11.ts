import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F11',
  'Result cache',
  'Reopening shows response #1 again.',
  {
    attributes: [['cache-results', true]],
    options: [],
    props: {
      loader: (() => {
        let n = 0;
        return () => later([`response #${++n}`], 300);
      })(),
    },
  },
);
