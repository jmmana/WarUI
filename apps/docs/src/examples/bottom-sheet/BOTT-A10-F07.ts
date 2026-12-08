import { ssrExample } from '../../lib/ssr/example.js';

export default ssrExample({
  featureId: 'BOTT-A10-F07',
  title: 'Zero-CLS server rendering and hydration',
  description:
    "A closed sheet takes no space in the first paint and an open one is readable before any script runs.",
  fixtures: ["bottom-sheet", "bottom-sheet-open"],
});
