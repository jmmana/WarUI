import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'SEAR-A10-F07',
  title: 'Server-side rendering and hydration',
  description:
    "The server sends a labelled search combobox with its value, hydrated without recreating it.",
  fixtures: ["search-box", "search-box-es"],
});
