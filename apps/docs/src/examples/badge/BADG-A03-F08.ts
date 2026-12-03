import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A03-F08',
    title: 'Gradient and custom colours',
    description:
      'The color attribute accepts a CSS colour or a linear, radial or conic gradient; foreground sets the text colour. Values are validated and anything that is not a plain colour or gradient is ignored. Contrast below 4.5:1 sets data-contrast-warning and warns in development.',
    expectedBehavior:
      'Choosing a colour or gradient repaints the badge; the pale and invalid choices show a contrast warning or the default colours.',
    controls: [
      choice('color', 'Colour', '#0b3d91', [
        '#0b3d91',
        'linear-gradient(90deg, #0b3d91, #6a1b9a)',
        '#eeeeee',
        'not a colour',
      ]),
    ],
    render(target, { color }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          badge(doc, '', [
            ['text', 'Custom'],
            ['color', String(color)],
            ['foreground', '#ffffff'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', 'Custom'],
      ['color', '#0b3d91'],
      ['foreground', '#ffffff'],
    ]),
);
