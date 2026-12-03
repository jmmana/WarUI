import {
  badge,
  badgeExample,
  badgeSource,
  host,
  range,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F12',
    title: 'Delta and trend marker',
    description:
      'An up or down arrow with the change since the last value. The arrow and the sign carry the meaning, not only the colour.',
    expectedBehavior:
      'Raising the count shows an up arrow with +n, lowering it a down arrow with the drop; an unchanged value shows a flat marker; screen readers hear "up n" or "down n".',
    controls: [range('count', 'Count', 12, 0, 500)],
    render(target, { count }) {
      const doc = target.ownerDocument;
      target.append(
        host(
          doc,
          badge(doc, '', [
            ['count', String(count)],
            ['delta', 'auto'],
            ['label', 'visitors'],
            ['show-zero', true],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['count', '12'],
      ['delta', 'auto'],
    ]),
);
