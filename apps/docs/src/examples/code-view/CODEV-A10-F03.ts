import { codeViewExample, samples } from '../../lib/code-view-example.js';

export default codeViewExample({
  featureId: 'CODEV-A10-F03',
  title: 'One select-list item per line',
  description:
    'Every item of the select list goes on its own line, indented one level under `SELECT`, with the comma at the end of the line (trailing, default). An item keeps its alias (`SUM(v.total) AS total`) and its expression together; long expressions break according to CODEV-A10-F15.',
  expectedBehavior:
    'One item per line in source order; aliases stay with their item.',
  controls: [],
  code: samples.oneLine,
  attributes: [['formatted', true]],
});
