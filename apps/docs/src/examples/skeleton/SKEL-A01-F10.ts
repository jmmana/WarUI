import {
  action,
  check,
  choice,
  eventLog,
  num,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
  wait,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A01-F10',
    title: 'First paint',
    description: 'The placeholders exist as soon as the element is mounted.',
    expectedBehavior: 'After Remount the placeholders are present immediately.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const host = doc.createElement('div');
      const ready = readout(doc);
      const mount = () => {
        const el = skeleton(doc, [
          ['variant', 'card'],
          ['lines', '3'],
        ]);
        el.loading = values.loading === true;
        host.replaceChildren(el);
        void el.updateComplete.then(() => {
          ready.textContent = `first-paint ready: ${el.placeholderVisible}`;
        });
      };
      mount();
      target.append(stack(doc, host, ready, action(doc, 'Remount', mount)));
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
      ['lines', '3'],
    ]),
);
