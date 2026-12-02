import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A03-F04',
    title: 'Shapes and pill form',
    description:
      'The shape attribute offers circle, rounded and pill. The badge is never narrower than it is tall, so a single digit stays round, and it grows with longer text. Padding and radii are logical, so RTL mirrors correctly.',
    expectedBehavior:
      'Choosing a shape changes the corners; the long badge grows with its text. An unknown shape shows the pill.',
    controls: [
      choice('shape', 'Shape', 'pill', ['circle', 'rounded', 'pill', 'unknown']),
    ],
    render(target, { shape }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, '', [
            ['text', '7'],
            ['variant', 'danger'],
            ['shape', String(shape)],
          ]),
          badge(doc, '', [
            ['text', 'Release candidate'],
            ['variant', 'danger'],
            ['shape', String(shape)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '7'],
      ['variant', 'danger'],
      ['shape', 'circle'],
    ]),
);
