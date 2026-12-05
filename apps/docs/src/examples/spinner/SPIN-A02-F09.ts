import {
  attrs,
  card,
  choice,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F09',
    title: 'Label beside or below',
    description:
      'Displays a visible text label beside or below the spinner (`top`, `bottom`, `start`, `end`) with configurable spacing.',
    expectedBehavior:
      'The label moves to the chosen side with the configured gap, wraps when long, and serves as the accessible name.',
    controls: [
      { name: 'label', label: 'Label text', type: 'text', default: 'Loading orders' },
      choice('position', 'Position', 'bottom', ['top', 'bottom', 'start', 'end']),
      choice('gap', 'Gap', '0.5rem', ['0.25rem', '0.5rem', '1rem', '1.5rem']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        card(
          doc,
          spinner(doc, [
            ...attrs(values, {
              label: 'label',
              position: 'label-position',
              gap: 'label-gap',
            }),
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Loading orders'],
      ['label-position', 'bottom'],
      ['label-gap', '0.5rem'],
    ]),
);
