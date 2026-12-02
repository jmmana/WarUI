import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F10',
    title: 'Pattern and ornament lines',
    description:
      'Draws patterns such as wavy, zigzag or ornaments between sections. Patterns are tokens.',
    expectedBehavior:
      'The select draws a wavy, zigzag, dotted or ornament line in the line colour. Patterns apply to horizontal dividers only. An invalid value falls back to a plain line.',
    controls: [
      choice('pattern', 'Pattern', 'zigzag', [
        'none',
        'wavy',
        'zigzag',
        'dots',
        'ornament',
      ]),
    ],
    api: [
      {
        kind: 'Attribute',
        name: 'pattern',
        type: "'none' | 'wavy' | 'zigzag' | 'dots' | 'ornament'",
        description:
          "Pattern of a horizontal line, sized from the thickness. Defaults to 'none'.",
      },
    ],
    render(target, { pattern }) {
      const doc = target.ownerDocument;
      target.append(
        stage(
          doc,
          divider(doc, [
            ['thickness', '3'],
            ['color', 'primary'],
            ['pattern', String(pattern)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    dividerSource(frame, [
      ['color', 'primary'],
      ['pattern', 'zigzag'],
    ]),
);
