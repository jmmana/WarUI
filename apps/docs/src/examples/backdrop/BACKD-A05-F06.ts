import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

type Described = HTMLElement & {
  describe(): string;
  describeChanges(): string;
};

export default backdropExample(
  {
    featureId: 'BACKD-A05-F06',
    title: 'Item-level semantics',
    description:
      'Each layer knows its place in the stack: describe() says "layer 2 of 3" and layerPosition is exposed.',
    expectedBehavior: 'Open two layers: each reports its position.',
    controls: [
      { name: 'label', label: 'Label', type: 'text', default: 'Filters' },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['label', String(v.label)],
        ['text-alt', 'visible'],
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['label', 'Filters'],
      ['text-alt', 'visible'],
    ]),
);
