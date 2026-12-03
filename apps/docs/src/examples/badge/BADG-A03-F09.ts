import {
  badge,
  badgeExample,
  badgeSource,
  card,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A03-F09',
    title: 'Shadow and elevation',
    description:
      'The elevation attribute adds a shadow from the --war-elevation-* tokens (0 none, 1 small, 2 medium) so badges stay legible over busy images. Values are clamped to 0–2. The shadow is removed in print and in forced-colour mode.',
    expectedBehavior:
      'Moving the slider strengthens or removes the shadow; out-of-range values are clamped.',
    controls: [
      {
        name: 'elevation',
        label: 'Elevation',
        type: 'number',
        default: 1,
        min: 0,
        max: 2,
      },
    ],
    render(target, { elevation }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          card(
            doc,
            badge(doc, '', [
              ['text', 'Sale'],
              ['variant', 'warning'],
              ['elevation', String(elevation)],
              ['ribbon', 'top-start'],
              ['ribbon-style', 'corner'],
            ]),
          ),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'Sale'],
      ['variant', 'warning'],
      ['elevation', '1'],
    ]),
);
