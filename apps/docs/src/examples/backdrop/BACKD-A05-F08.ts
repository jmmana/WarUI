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
    featureId: 'BACKD-A05-F08',
    title: 'Tooltips and hover content',
    description:
      'close-hint shows a tooltip on hover and focus of the close button; Escape hides it before closing the layer.',
    expectedBehavior: 'Focus the close button to see the hint.',
    controls: [
      {
        name: 'hint',
        label: 'Hint',
        type: 'text',
        default: 'Close this panel',
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['modal', true],
        ['close-button', 'top-end'],
        ['close-hint', String(v.hint)],
      ]);
      const layer = demo.backdrop as unknown as Described;
      void layer;
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['close-button', 'top-end'],
      ['close-hint', 'Close this panel'],
    ]),
);
