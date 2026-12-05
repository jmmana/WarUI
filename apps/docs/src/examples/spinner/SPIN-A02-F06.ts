import {
  card,
  check,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F06',
    title: 'Track appearance',
    description:
      'Shows or hides the decorative circle behind the arc and adjusts its opacity and colour.',
    expectedBehavior:
      'The background track appears, fades or disappears as the controls change.',
    controls: [
      check('track', 'Show track', true),
      num('trackOpacity', 'Track opacity (%)', 45, 0, 100),
    ],
    render(target, { track, trackOpacity }) {
      const doc = target.ownerDocument;
      target.append(
        card(
          doc,
          spinner(doc, [
            ['size', 'xl'],
            ['determinate', true],
            ['value', '65'],
            ['show-value', true],
            ['label', 'Uploading'],
            ...(track === true ? [] : ([['track', 'false']] as const)),
            ['track-opacity', String(Number(trackOpacity) / 100)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '65'],
      ['track-opacity', '0.45'],
      ['label', 'Uploading'],
    ]),
);
