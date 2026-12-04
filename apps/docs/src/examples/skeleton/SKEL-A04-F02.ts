import {
  choice,
  frame,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A04-F02',
    title: 'Narrow 320px viewport',
    description:
      'Placeholders stay inside a 320px frame even when a large fixed width is set.',
    expectedBehavior:
      'All variants stay contained within 320px with 0px horizontal overflow.',
    controls: [
      choice('variant', 'variant', 'card', ['text', 'card', 'list-item']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = frame(doc, '320px');
      const el = skeleton(doc, [
        ['loading', true],
        ['variant', String(values.variant)],
        ['width', '900px'],
      ]);
      const avatar = skeleton(doc, [
        ['loading', true],
        ['variant', 'circle'],
        ['width', '48px'],
      ]);
      const note = readout(doc, 'Overflow: …');
      box.append(avatar, el);
      target.append(stack(doc, box, note));
      requestAnimationFrame(() => {
        const overflow = Math.max(0, box.scrollWidth - box.clientWidth);
        note.textContent = `Overflow: ${overflow}px`;
      });
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
      ['width', '900px'],
    ]),
);
