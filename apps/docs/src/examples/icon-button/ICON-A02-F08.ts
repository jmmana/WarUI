import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F08',
    title: 'Elevation and shadow',
    description:
      'The elevation attribute (0-3) adds a shadow for floating buttons; strength comes from shadow tokens.',
    expectedBehavior: 'Higher elevation casts a stronger shadow.',
    controls: [choice('elevation', 'Elevation', '2', ['0', '1', '2', '3'])],
    render(target, { elevation }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['heart', 'star', 'search'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['elevation', String(elevation)],
            ]),
          ),
        ),
      );
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Favourite'],
      ['icon', 'heart'],
      ['elevation', '2'],
    ]),
);
