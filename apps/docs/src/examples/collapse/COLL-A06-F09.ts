import { collapseStyleExample } from '../../lib/collapse-example.js';
import { choice } from '../../lib/element-example.js';

export default collapseStyleExample(
  {
    featureId: 'COLL-A06-F09',
    title: 'Typography and figures',
    expectedBehavior:
      'Choose a font and scale. Long labels wrap and tabular figures have consistent widths in supporting fonts.',
    controls: [
      choice('demo-font', 'Font', 'system-ui', [
        'system-ui',
        'serif',
        'monospace',
      ]),
      {
        name: 'font-scale',
        label: 'Text scale',
        type: 'number',
        min: 0.75,
        max: 2,
        default: 1,
      },
    ],
  },
  undefined,
  [['label', 'Projected earnings and outstanding totals for the quarter']],
  (v) =>
    `.coll-a06-f09 { --war-collapse-font-family: ${v['demo-font']}; --war-collapse-font-numeric: tabular-nums; }`,
);
