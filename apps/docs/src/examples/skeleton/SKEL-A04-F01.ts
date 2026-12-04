import {
  frame,
  num,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A04-F01',
    title: 'Fluid full-width sizing',
    description:
      'width="100%" makes placeholders follow the width of their container.',
    expectedBehavior:
      'Skeleton lines and blocks resize fluidly with the frame width.',
    controls: [num('frameWidth', 'Frame width (px)', 480, 240, 760)],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = frame(doc, `${Number(values.frameWidth)}px`);
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'text'],
        ['lines', '3'],
        ['width', '100%'],
      ]);
      box.append(el);
      target.append(
        stack(doc, box, readout(doc, `frame: ${Number(values.frameWidth)}px`)),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'text'],
      ['lines', '3'],
      ['width', '100%'],
    ]),
);
