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
    featureId: 'SKEL-A04-F04',
    title: 'Aspect-ratio adaptation',
    description:
      'aspect-ratio keeps the placeholder height proportional while the container resizes.',
    expectedBehavior:
      'Height scales proportionally with width to maintain 16/9 ratio.',
    controls: [num('frameWidth', 'Container width (px)', 400, 280, 640)],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = frame(doc, `${Number(values.frameWidth)}px`);
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', 'rect'],
        ['aspect-ratio', '16/9'],
        ['width', '100%'],
      ]);
      const note = readout(doc, '…');
      box.append(el);
      target.append(stack(doc, box, note));
      requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        note.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)} px`;
      });
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'rect'],
      ['aspect-ratio', '16/9'],
      ['width', '100%'],
    ]),
);
