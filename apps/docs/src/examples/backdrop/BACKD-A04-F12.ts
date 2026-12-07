import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A04-F12',
    title: 'Print and export behaviour',
    description:
      'The layer is hidden in print and PDF export automatically; print="show" opts out.',
    expectedBehavior: 'Use the browser print preview: the layer disappears.',
    controls: [choice('print', 'Print', 'hide', ['hide', 'show'])],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['print', String(v.print)],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['print', 'hide'],
    ]),
);
