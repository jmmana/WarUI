import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

type Described = HTMLElement & {
  describe(): string;
  describeChanges(): string;
};

export default backdropExample(
  {
    featureId: 'BACKD-A05-F07',
    title: 'Pointer-free alternatives',
    description:
      'With swipe set, the matching arrow key dismisses the layer, so no gesture is required.',
    expectedBehavior: 'Press the arrow key for the swipe direction.',
    controls: [
      choice('swipe', 'Swipe direction', 'down', [
        'down',
        'up',
        'left',
        'right',
        'any',
      ]),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['swipe', String(v.swipe)],
        ['focus-content', true],
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
      const b = doc.createElement('button');
      b.textContent = 'Focus here, then press the arrow key';
      demo.backdrop.append(b);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['swipe', 'down'],
    ]),
);
