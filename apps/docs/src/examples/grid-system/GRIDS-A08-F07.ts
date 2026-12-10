import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'GRIDS-A08-F07',
  title: 'Server-rendered dashboard',
  description:
    'Compare English and Spanish dashboards before and after hydration. Static cells have list semantics and three columns before scripts run; resize observers start when connected in the browser.',
  fixtures: ['grid-system', 'grid-system-es'],
});
