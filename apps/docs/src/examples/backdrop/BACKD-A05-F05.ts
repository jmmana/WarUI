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
    featureId: 'BACKD-A05-F05',
    title: 'Data as text alternative',
    description:
      'text-alt shows the layer as a sentence (visible) or only to assistive technology (sr); describe() returns it.',
    expectedBehavior: 'The sentence follows the layer state.',
    controls: [
      choice('text-alt', 'Text alternative', 'visible', ['visible', 'sr']),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['label', 'Upload'],
        ['message', 'Uploading'],
        ['progress', '40'],
        ['loading', true],
        ['text-alt', String(v['text-alt'])],
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['label', 'Upload'],
      ['text-alt', 'visible'],
    ]),
);
