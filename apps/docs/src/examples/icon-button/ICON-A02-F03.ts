import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F03',
    title: 'Filled, tonal, outlined and ghost',
    description:
      'The appearance attribute offers filled, soft (tonal) and outlined styles; colours are design tokens.',
    expectedBehavior: 'Each appearance restyles the button with the same tone.',
    controls: [
      choice('appearance', 'Appearance', 'filled', [
        'filled',
        'soft',
        'outlined',
      ]),
    ],
    render(target, { appearance }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['heart', 'star', 'search'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['appearance', String(appearance)],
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
      ['appearance', 'filled'],
    ]),
);
