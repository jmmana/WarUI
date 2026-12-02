import {
  card,
  choice,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A01-F12',
    title: 'Text-frame spinner',
    description:
      'Cycles through text frames such as braille dots or a line instead of a drawn shape; the box keeps the width of the widest frame.',
    expectedBehavior:
      'The characters change at the chosen interval without moving the surrounding layout; one status text is exposed.',
    controls: [
      choice('frames', 'Frame set', 'braille', ['braille', 'line', 'arc', 'bounce']),
      num('frameInterval', 'Interval (ms)', 80, 16, 1000),
    ],
    render(target, { frames, frameInterval }) {
      const doc = target.ownerDocument;
      const text = doc.createElement('span');
      text.textContent = 'Compiling';
      target.append(
        card(
          doc,
          spinner(doc, [
            ['type', 'text'],
            ['size', 'sm'],
            ['label', 'Compiling'],
            ['frames', String(frames)],
            ['frame-interval', String(frameInterval)],
          ]),
          text,
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['type', 'text'],
      ['frames', 'braille'],
      ['frame-interval', '80'],
      ['label', 'Compiling'],
    ]),
);
