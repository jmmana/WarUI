import {
  attrs,
  card,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A01-F06',
    title: 'Determinate progress ring',
    description:
      'Fills a ring from the minimum to the maximum when the amount of work is known, and exposes progress semantics.',
    expectedBehavior:
      'The ring fills in proportion to the value and eases to each new value; values outside the range are clamped.',
    controls: [num('value', 'Value', 40, -20, 120)],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        card(
          doc,
          spinner(doc, [
            ['determinate', ''],
            ['size', 'xl'],
            ['label', 'Upload progress'],
            ['min', '0'],
            ['max', '100'],
            ...attrs(values, { value: 'value' }),
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '40'],
      ['min', '0'],
      ['max', '100'],
      ['label', 'Upload progress'],
    ]),
);
