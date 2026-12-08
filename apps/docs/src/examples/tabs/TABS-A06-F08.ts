import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'TABS-A06-F08',
  title: 'Server rendering and hydration',
  description:
    "The selected tab and its panel are in the server response and stay selected after hydration.",
  fixtures: ["tabs"],
});
