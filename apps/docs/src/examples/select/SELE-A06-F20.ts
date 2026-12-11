import { selectDemo, later, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F20',
  'Warm-up preloading',
  'Hover or focus the trigger: the load starts before it opens.',
  {
    options: [],
    attributes: [['preload', 'intent']],
    props: { loader: () => later(cities, 1200) },
    events: ['war-load-start', 'war-load'],
  },
);
