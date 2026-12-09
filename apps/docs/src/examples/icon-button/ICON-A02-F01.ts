import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F01',
    title: 'Shapes: circle, square, rounded',
    description:
      'The shape attribute picks circle, square, rounded or pill; the focus ring follows the shape.',
    expectedBehavior:
      'Choosing a shape changes the corner radius of the buttons.',
    controls: [
      choice('shape', 'Shape', 'circle', [
        'circle',
        'square',
        'rounded',
        'pill',
      ]),
    ],
    render(target, { shape }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['heart', 'star', 'search'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['shape', String(shape)],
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
      ['shape', 'circle'],
    ]),
);
