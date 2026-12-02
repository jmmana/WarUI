import { chip, chipExample, chipSource, row } from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A01-F03',
    title: 'Trailing icon and count',
    description:
      'A count or icon follows the label and moves to the other side in right-to-left text. Large counts are capped.',
    expectedBehavior:
      'Changing the count updates the number; above 99 it reads 99+ with the full number as tooltip.',
    controls: [
      {
        name: 'count',
        label: 'Count',
        type: 'number',
        default: 12,
        min: 0,
        max: 100000,
      },
    ],
    render(target, { count }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          chip(doc, '', [
            ['label', 'Inbox'],
            ['count', String(count)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Inbox'],
      ['count', '12'],
    ]),
);
