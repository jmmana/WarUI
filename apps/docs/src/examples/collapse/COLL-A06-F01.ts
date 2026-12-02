import { collapseStyleExample } from '../../lib/collapse-example.js';
import { choice } from '../../lib/element-example.js';

export default collapseStyleExample(
  {
    featureId: 'COLL-A06-F01',
    title: 'Design tokens',
    expectedBehavior:
      'Choose a radius and padding. The wrapper passes both tokens to the disclosure.',
    controls: [
      choice('demo-radius', 'Radius', '0.5rem', ['0', '0.5rem', '1rem']),
      choice('demo-padding', 'Padding', '0.75rem', [
        '0.5rem',
        '0.75rem',
        '1.5rem',
      ]),
    ],
  },
  undefined,
  [],
  (v) =>
    `.coll-a06-f01 { --war-collapse-radius: ${v['demo-radius']}; --war-collapse-padding: ${v['demo-padding']}; }`,
);
