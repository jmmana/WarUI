import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F03',
    title: 'Line styles',
    description: 'Offers solid, dashed, dotted and double lines. Style is data.',
    expectedBehavior:
      'The select switches the line between solid, dashed, dotted and double. A double line is at least three border widths thick so both strokes show. An invalid value falls back to solid. In forced-colours mode the line uses the system text colour.',
    controls: [
      choice('lineStyle', 'Line style', 'dashed', [
        'solid',
        'dashed',
        'dotted',
        'double',
      ]),
    ],
    api: [
      {
        kind: 'Attribute',
        name: 'line-style',
        type: "'solid' | 'dashed' | 'dotted' | 'double'",
        description: "Border style of the line. Defaults to 'solid'.",
      },
    ],
    render(target, { lineStyle }) {
      const doc = target.ownerDocument;
      target.append(
        stage(doc, divider(doc, [['line-style', String(lineStyle)]])),
      );
    },
  },
  (frame) => dividerSource(frame, [['line-style', 'dashed']]),
);
