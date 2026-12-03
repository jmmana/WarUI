import {
  card,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A01-F09',
    title: 'Segmented spinner',
    description:
      'Divides the ring into fixed segments that light up step by step, for a known number of stages.',
    expectedBehavior:
      'Segments light up as the active count rises; the step button adds one segment until all are lit, then starts over.',
    controls: [
      num('segments', 'Segments', 5, 1, 24),
      num('active', 'Active segments', 2, 0, 24),
    ],
    render(target, { segments, active }) {
      const doc = target.ownerDocument;
      const ring = spinner(doc, [
        ['size', 'xl'],
        ['label', 'Installation steps'],
        ['show-value', ''],
        ['segments', String(segments)],
        ['active-segments', String(active)],
      ]);
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Next step';
      button.addEventListener('click', () => {
        const next = Number(ring.getAttribute('active-segments')) + 1;
        ring.setAttribute(
          'active-segments',
          String(next > Number(segments) ? 0 : next),
        );
      });
      target.append(card(doc, ring, button));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['segments', '5'],
      ['active-segments', '2'],
      ['segment-gap', '8'],
      ['label', 'Installation steps'],
    ]),
);
