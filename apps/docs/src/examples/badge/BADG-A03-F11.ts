import {
  badge,
  badgeExample,
  badgeSource,
  card,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A03-F11',
    title: 'Sticky and attention badges',
    description:
      'The ribbon attribute pins a badge to a corner of its positioned host: top-start, top-end, bottom-start or bottom-end. Placement uses logical sides, so it mirrors in RTL. ribbon-style switches between a ribbon tab and a flush corner badge; unknown values are ignored.',
    expectedBehavior:
      'Choosing a placement moves the badge to that corner of the card; an unknown placement leaves it inline.',
    controls: [
      choice('ribbon', 'Placement', 'top-end', [
        'top-start',
        'top-end',
        'bottom-start',
        'bottom-end',
        'unknown',
      ]),
    ],
    render(target, { ribbon }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          card(
            doc,
            badge(doc, '', [
              ['text', 'New'],
              ['variant', 'primary'],
              ['ribbon', String(ribbon)],
            ]),
          ),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'New'],
      ['variant', 'primary'],
      ['ribbon', 'top-end'],
    ]),
);
