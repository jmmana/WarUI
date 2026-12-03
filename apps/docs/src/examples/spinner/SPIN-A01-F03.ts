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
    featureId: 'SPIN-A01-F03',
    title: 'Bars spinner',
    description:
      'Vertical or radial bars that rise and fall in a wave, like an audio meter.',
    expectedBehavior:
      'The wave pattern changes with the bar count, width and phase delay; a delay of 0 moves all bars together.',
    controls: [
      num('barCount', 'Bar count', 5, 1, 12),
      num('barWidth', 'Bar width (% of size)', 12, 2, 30),
      num('phaseDelay', 'Phase delay (ms)', 120, 0, 1000),
      choice('barLayout', 'Layout', 'linear', ['linear', 'radial']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        card(
          doc,
          spinner(doc, [
            ['type', 'bars'],
            ['size', 'lg'],
            ['label', 'Analysing audio'],
            ...attrs(values, {
              barCount: 'bar-count',
              barWidth: 'bar-width',
              phaseDelay: 'phase-delay',
              barLayout: 'bar-layout',
            }),
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['type', 'bars'],
      ['bar-count', '5'],
      ['bar-width', '12'],
      ['phase-delay', '120'],
      ['label', 'Analysing audio'],
    ]),
);
