import {
  action,
  check,
  profile,
  readout,
  skeleton,
  skeletonExample,
  skeletonSource,
  stack,
} from '../../lib/skeleton-example.js';

export default skeletonExample(
  {
    featureId: 'SKEL-A03-F01',
    title: 'Content reveal',
    description:
      'A skeleton wraps a rich card and reveals it when loading ends.',
    expectedBehavior:
      'Placeholders show while loading is on and the wrapped card appears when it is off.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [], profile(doc));
      el.loading = values.loading === true;
      const note = readout(doc, `loading: ${el.loading}`);
      target.append(
        stack(
          doc,
          el,
          note,
          action(doc, 'Toggle Loading', () => {
            el.loading = !el.loading;
            note.textContent = `loading: ${el.loading}`;
          }),
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['loading', true]]),
);
