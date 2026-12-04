import {
  avatar,
  avatarExample,
  avatarSource,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A02-F08',
    title: 'Shadow and elevation',
    description:
      'The elevation attribute adds a shadow from the --war-elevation-* tokens (0 none, 1 small, 2 medium). Values are clamped to 0–2. The shadow is removed in print.',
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
          avatar(doc, '', [
            ['name', 'Ada Lovelace'],
            ['size', 'xl'],
            ['elevation', String(elevation)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['elevation', '1'],
    ]),
);
