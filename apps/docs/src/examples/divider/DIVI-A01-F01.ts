import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F01',
    title: 'Horizontal divider',
    description:
      'Draws a horizontal line that fills its container width. Spacing around it uses tokens.',
    expectedBehavior:
      'By default the line spans the full width of the container, between the two text blocks. Switching the orientation turns it into a vertical line. An invalid orientation falls back to horizontal.',
    controls: [
      choice('orientation', 'Orientation', 'horizontal', [
        'horizontal',
        'vertical',
      ]),
    ],
    api: [
      {
        kind: 'Attribute',
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        description:
          "Direction of the line. Defaults to 'horizontal'; invalid values fall back to it.",
      },
      {
        kind: 'Accessibility',
        name: 'role="separator"',
        description:
          'The divider is exposed as a separator; vertical dividers add aria-orientation="vertical". Use `decorative` to hide it.',
      },
    ],
    render(target, { orientation }) {
      const doc = target.ownerDocument;
      const vertical = orientation === 'vertical';
      target.append(
        stage(
          doc,
          divider(doc, [['orientation', String(orientation)]]),
          vertical,
        ),
      );
    },
  },
  (frame) => dividerSource(frame, [['orientation', 'horizontal']]),
);
