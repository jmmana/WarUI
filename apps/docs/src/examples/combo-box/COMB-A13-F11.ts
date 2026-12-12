import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'COMB-A13-F11',
  title: 'Hydration Safety and Pre-Hydration Input Preservation',
  description:
    'Hydration keeps the server nodes. Text typed into the server input before hydration is folded into the component state and reported by war-hydrated.',
  fixtures: ['combo-box'],
});
