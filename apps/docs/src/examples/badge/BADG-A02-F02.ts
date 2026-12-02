import {
  anchor,
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A02-F02',
    title: 'Overlap and offset for circles',
    description:
      'overlap="circular" moves the badge along the arc of a round host so it touches the circle instead of floating in the empty corner of its box. The inset is the --war-badge-overlap token (default 14.64% of the host). Unknown values fall back to rectangular.',
    expectedBehavior:
      'With circular overlap the badge sits on the edge of the round host; rectangular leaves it at the corner of the box.',
    controls: [
      choice('overlap', 'Overlap', 'circular', [
        'rectangular',
        'circular',
        'oval',
      ]),
    ],
    render(target, { overlap }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          anchor(
            doc,
            'circle',
            badge(doc, '', [
              ['variant', 'success'],
              ['status', 'online'],
              ['shape', 'circle'],
              ['size', 'sm'],
              ['placement', 'bottom-end'],
              ['bordered', ''],
              ['overlap', String(overlap)],
            ]),
          ),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['status', 'online'],
      ['shape', 'circle'],
      ['size', 'sm'],
      ['placement', 'bottom-end'],
      ['overlap', 'circular'],
    ]),
);
