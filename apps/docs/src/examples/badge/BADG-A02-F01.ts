import {
  anchor,
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

const corners = ['top-start', 'top-end', 'bottom-start', 'bottom-end'];

export default badgeExample(
  {
    featureId: 'BADG-A02-F01',
    title: 'Corner placement',
    description:
      'The placement attribute anchors the badge to a corner of its positioned host and overlaps the corner by half the badge. Positions are logical, so start and end follow the writing direction. Invalid values are ignored and the badge stays inline.',
    expectedBehavior:
      'Choosing a corner moves the badge to that corner of both the square and the round host; an invalid value leaves it unanchored.',
    controls: [
      choice('placement', 'Placement', 'top-end', [...corners, 'invalid']),
    ],
    render(target, { placement }) {
      const doc = target.ownerDocument;
      const mark = (): [string, string][] => [
        ['text', '3'],
        ['variant', 'danger'],
        ['shape', 'circle'],
        ['label', '3 unread'],
        ['placement', String(placement)],
      ];
      target.append(
        row(
          doc,
          anchor(doc, 'square', badge(doc, '', mark())),
          anchor(doc, 'circle', badge(doc, '', mark())),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '3'],
      ['variant', 'danger'],
      ['shape', 'circle'],
      ['label', '3 unread'],
      ['placement', 'top-end'],
    ]),
);
