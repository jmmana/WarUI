import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A05-F05',
    title: 'Data as text alternative',
    description:
      'The full state of the badge (name, count or dot, status and anchor) is available as text. text-alternative shows it, keeps it for assistive technology only (linked with aria-describedby) or removes it. describe() returns the same sentence.',
    expectedBehavior:
      'Choosing visible shows the text form next to the badge and it matches the visual.',
    controls: [
      choice('visibility', 'Visibility', 'visible', [
        'sr',
        'visible',
        'hidden',
      ]),
    ],
    render(target, { visibility }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, '', [
            ['text', '12'],
            ['status', 'online'],
            ['placement', 'top-end'],
            ['text-alternative', String(visibility)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '12'],
      ['status', 'online'],
      ['placement', 'top-end'],
      ['text-alternative', 'visible'],
    ]),
);
