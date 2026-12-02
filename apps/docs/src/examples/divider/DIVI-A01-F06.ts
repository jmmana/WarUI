import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A01-F06',
    title: 'Gradient and fading lines',
    description:
      'Draws lines that fade at the ends or follow a gradient. Colours are tokens.',
    expectedBehavior:
      'The select fades the line at both ends, only at the inline start or only at the inline end. The fade follows the writing direction. An invalid value falls back to no gradient.',
    controls: [
      choice('gradient', 'Gradient', 'fade', [
        'none',
        'fade',
        'fade-start',
        'fade-end',
      ]),
    ],
    api: [
      {
        kind: 'Attribute',
        name: 'gradient',
        type: "'none' | 'fade' | 'fade-start' | 'fade-end'",
        description:
          'Fades the line to transparent using the line colour token. Defaults to none.',
      },
    ],
    render(target, { gradient }) {
      const doc = target.ownerDocument;
      target.append(
        stage(
          doc,
          divider(doc, [
            ['thickness', '3'],
            ['color', 'primary'],
            ['gradient', String(gradient)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    dividerSource(frame, [
      ['color', 'primary'],
      ['gradient', 'fade'],
    ]),
);
