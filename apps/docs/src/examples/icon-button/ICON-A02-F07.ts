import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F07',
    title: 'Progress ring around the button',
    description:
      'The progress attribute draws a ring around the button for recording or upload; values are clamped to 0-100.',
    expectedBehavior: 'The ring fills to the chosen percentage.',
    controls: [
      choice('progress', 'Progress (0-100)', '60', ['0', '25', '60', '100']),
    ],
    render(target, { progress }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['upload', 'heart', 'star'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['icon', 'upload'],
              ['progress', String(progress)],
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
      ['icon', 'upload'],
      ['progress', '60'],
    ]),
);
