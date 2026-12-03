import {
  card,
  choice,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

const FORMATS = {
  percent: 'percent',
  value: 'value',
  template: '{value} of {max} MB',
};

export default spinnerExample(
  {
    featureId: 'SPIN-A01-F08',
    title: 'Percentage and value label',
    description:
      'Prints the value in the centre or beside the ring with a formatter for percent, raw values or a custom template.',
    expectedBehavior:
      'The label updates with the value in the chosen place and format; long text shrinks and wraps inside the ring.',
    controls: [
      num('value', 'Value', 64, 0, 100),
      choice('format', 'Format', 'percent', Object.keys(FORMATS)),
      choice('position', 'Position', 'center', ['center', 'outside']),
    ],
    render(target, { value, format, position }) {
      const doc = target.ownerDocument;
      target.append(
        card(
          doc,
          spinner(doc, [
            ['determinate', ''],
            ['show-value', ''],
            ['size', 'xl'],
            ['label', 'Upload progress'],
            ['value', String(value)],
            ['value-format', FORMATS[format as keyof typeof FORMATS] ?? 'percent'],
            ['label-position', String(position)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['show-value', true],
      ['value', '64'],
      ['value-format', 'percent'],
      ['label-position', 'center'],
      ['label', 'Upload progress'],
    ]),
);
