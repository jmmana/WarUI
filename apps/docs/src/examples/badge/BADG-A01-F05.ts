import {
  badge,
  badgeExample,
  badgeSource,
  check,
  host,
  range,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A01-F05',
    title: 'Show zero',
    description:
      'Zero hides the badge by default. Turn show-zero on to display it.',
    expectedBehavior:
      'With a count of 0 the badge is hidden; with show-zero it shows 0. null and undefined always hide it.',
    controls: [
      range('count', 'Count', 0, 0, 20),
      check('showZero', 'Show zero'),
    ],
    render(target, { count, showZero }) {
      const doc = target.ownerDocument;
      const attributes: [string, string | true][] = [
        ['count', String(count)],
        ['label', 'items'],
      ];
      if (showZero) attributes.push(['show-zero', true]);
      target.append(host(doc, badge(doc, '', attributes)));
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['count', '0'],
      ['show-zero', true],
    ]),
);
