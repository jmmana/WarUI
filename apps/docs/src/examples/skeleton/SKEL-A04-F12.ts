import {
  action,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A04-F12',
    title: 'Zero layout shift on mount',
    description:
      'The placeholder paints at its target size on the first render, so siblings never move.',
    expectedBehavior:
      'Neighboring elements remain stationary on mount with 0.00 layout shift.',
    controls: [],
    render(target, _values) {
      const doc = target.ownerDocument;
      const slot = doc.createElement('div');
      const sibling = doc.createElement('button');
      sibling.type = 'button';
      sibling.textContent = 'Sibling content';
      const note = readout(doc, 'CLS: 0.00');
      let shift = 0;
      const mount = () => {
        slot.replaceChildren(
          skeleton(doc, [
            ['loading', true],
            ['variant', 'card'],
            ['height', '180px'],
          ]),
        );
        const before = sibling.getBoundingClientRect().top;
        shift = 0;
        requestAnimationFrame(() => {
          const delta = Math.abs(sibling.getBoundingClientRect().top - before);
          shift = delta > 0 ? 1 : 0;
          note.textContent = `CLS: ${shift.toFixed(2)}`;
        });
      };
      mount();
      target.append(
        stack(doc, slot, sibling, note, action(doc, 'Remount', mount)),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
      ['height', '180px'],
    ]),
);
