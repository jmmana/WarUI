import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A07-F01',
    title: 'Right-to-left mirroring',
    description:
      'direction="rtl" (or a page dir) mirrors the close button, edge slide, progress and step order using logical properties.',
    expectedBehavior:
      'The close button and the layer content move to the other side.',
    controls: [choice('direction', 'Direction', 'rtl', ['ltr', 'rtl'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      void doc;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
        ['close-button', 'top-end'],
        ['edge', 'end'],
        ['steps', 'One,Two,Three'],
        ['direction', String(v.direction)],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
      ['close-button', 'top-end'],
      ['direction', 'rtl'],
    ]),
);
