import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'TABS-A10-F07',
  title: 'Server-side rendering and hydration',
  description:
    "Server and client render the same selected tab in each locale.",
  fixtures: ["tabs", "tabs-es"],
});
