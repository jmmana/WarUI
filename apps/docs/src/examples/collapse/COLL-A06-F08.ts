import { collapseStyleExample } from '../../lib/collapse-example.js';
import { choice } from '../../lib/element-example.js';

export default collapseStyleExample(
  {
    featureId: 'COLL-A06-F08',
    title: 'Accent palettes',
    expectedBehavior:
      'Change the accent family and scale index. The disclosure symbol still communicates open state.',
    controls: [
      choice('palette', 'Palette', 'sequential', [
        'sequential',
        'diverging',
        'categorical',
        'custom',
      ]),
      choice('color-scale', 'Scale index', '1', ['1', '2', '3']),
    ],
  },
  undefined,
  [],
  (v) =>
    v.palette === 'custom'
      ? '.coll-a06-f08 { --war-collapse-palette-accent: var(--war-color-secondary); }'
      : '',
);
