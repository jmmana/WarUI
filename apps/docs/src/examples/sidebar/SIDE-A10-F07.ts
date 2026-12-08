import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'SIDE-A10-F07',
  title: 'Server-side rendering and hydration',
  description:
    "Server and client render the same navigation in each locale.",
  fixtures: ["sidebar", "sidebar-es"],
});
