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
    featureId: 'BADG-A02-F05',
    title: 'Badge on avatars and images',
    description:
      'The bordered attribute separates the badge from the picture behind it with a ring. The ring colour is the --war-badge-ring-color token (default the surface colour), also drawn in print and as an outline in forced-colour mode.',
    expectedBehavior:
      'Turning bordered on draws a ring between the status dot and the avatar.',
    controls: [check('bordered', 'Bordered', true)],
    render(target, { bordered }) {
      const doc = target.ownerDocument;
      const avatar = anchor(
        doc,
        'circle',
        badge(doc, '', [
          ['status', 'online'],
          ['shape', 'circle'],
          ['size', 'sm'],
          ['placement', 'bottom-end'],
          ['overlap', 'circular'],
          ...(bordered ? ([['bordered', true]] as [string, true][]) : []),
        ]),
      );
      avatar.style.background = 'var(--war-color-primary)';
      target.append(row(doc, avatar));
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['status', 'online'],
      ['shape', 'circle'],
      ['size', 'sm'],
      ['placement', 'bottom-end'],
      ['overlap', 'circular'],
      ['bordered', true],
    ]),
);
