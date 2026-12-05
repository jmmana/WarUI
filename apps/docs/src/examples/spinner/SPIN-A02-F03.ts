import {
  attrs,
  card,
  choice,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F03',
    title: 'Stroke width and caps',
    description:
      'Controls how thick the ring stroke is relative to its size and whether the arc ends are `round`, `square` or `flat`.',
    expectedBehavior:
      'The ring thickens or thins without clipping outside its box and the arc ends change shape.',
    controls: [
      num('strokeWidth', 'Stroke width', 8, 1, 50),
      choice('strokeCap', 'Stroke cap', 'round', ['round', 'square', 'flat']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        card(
          doc,
          spinner(doc, [
            ['size', 'xl'],
            ['label', 'Loading'],
            ...attrs(values, {
              strokeWidth: 'stroke-width',
              strokeCap: 'stroke-cap',
            }),
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['size', 'xl'],
      ['stroke-width', '4'],
      ['stroke-cap', 'round'],
      ['label', 'Loading'],
    ]),
);
