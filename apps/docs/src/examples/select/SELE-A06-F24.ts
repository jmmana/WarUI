import { selectDemo, later, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F24',
  'Request lifecycle events',
  'war-request reports start, success, error, cancel, cache-hit and retry.',
  {
    options: [],
    props: { cacheResults: true, loader: () => later(cities, 500) },
    events: ['war-request'],
  },
);
