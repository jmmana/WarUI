import { collapseStyleExample } from '../../lib/collapse-example.js';
import { choice } from '../../lib/element-example.js';

export default collapseStyleExample(
  {
    featureId: 'COLL-A06-F05',
    title: 'Style a named part',
    expectedBehavior:
      'Choose a part and a decoration. The disclosure continues to open and close.',
    controls: [
      choice('demo-part', 'Part', 'header', [
        'header',
        'icon',
        'panel',
        'content',
      ]),
      choice('demo-style', 'Decoration', 'underline', [
        'underline',
        'overline',
      ]),
    ],
  },
  undefined,
  [],
  (v) =>
    `.coll-a06-f05 war-collapse::part(${v['demo-part']}) { text-decoration: ${v['demo-style']}; }`,
);
