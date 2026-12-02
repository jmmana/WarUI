import {
  anchor,
  badge,
  badgeExample,
  badgeSource,
  check,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A02-F09',
    title: 'Stacked badges',
    description:
      'Two badges can share one host: the second one carries the secondary attribute and stacks inward from the first along the block axis, so a count and a status dot never overlap. The order is the data order of your markup; secondary needs a placement.',
    expectedBehavior:
      'Turning the secondary badge on shows a status dot below the count; turning it off shows the count alone.',
    controls: [check('secondary', 'Secondary badge', true)],
    render(target, { secondary }) {
      const doc = target.ownerDocument;
      const children = [
        badge(doc, '', [
          ['text', '3'],
          ['variant', 'danger'],
          ['shape', 'circle'],
          ['label', '3 unread'],
          ['placement', 'top-end'],
        ]),
      ];
      if (secondary)
        children.push(
          badge(doc, '', [
            ['status', 'online'],
            ['shape', 'circle'],
            ['size', 'sm'],
            ['placement', 'top-end'],
            ['secondary', ''],
          ]),
        );
      target.append(row(doc, anchor(doc, 'square', ...children)));
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['status', 'online'],
      ['shape', 'circle'],
      ['size', 'sm'],
      ['placement', 'top-end'],
      ['secondary', true],
    ]),
);
