import { collapseStyleExample } from '../../lib/collapse-example.js';
import { check } from '../../lib/element-example.js';

export default collapseStyleExample(
  {
    featureId: 'COLL-A06-F06',
    title: 'Style reflected state',
    expectedBehavior:
      'Apply independent styles for open, disabled, loading and empty states.',
    controls: [
      check('disabled', 'Disabled'),
      check('loading', 'Loading'),
      check('demo-empty', 'Empty'),
    ],
  },
  undefined,
  [],
  () => `
    .coll-a06-f06 [data-state~="open"]::part(icon) { font-weight: bold; }
    .coll-a06-f06 [data-state~="disabled"]::part(header) { border-style: dashed; }
    .coll-a06-f06 [data-state~="loading"]::part(content) { font-style: italic; }
    .coll-a06-f06 [data-state~="empty"]::part(panel) { text-decoration: underline; }
  `,
  (v) => (v['demo-empty'] ? '' : '<p>Panel content</p>'),
);
