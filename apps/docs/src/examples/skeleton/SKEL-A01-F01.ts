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
    featureId: 'SKEL-A01-F01',
    title: 'Loading state toggle',
    description:
      'A skeleton wraps a profile card and shows placeholders while loading.',
    expectedBehavior:
      'Placeholders show when loading is on and the card is revealed when it is off.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [], profile(doc));
      el.loading = values.loading === true;
      const badge = readout(doc, `loading: ${el.loading}`);
      target.append(
        stack(
          doc,
          el,
          badge,
          action(doc, 'Toggle Loading', () => {
            el.setLoading(!el.isLoading());
            badge.textContent = `loading: ${el.isLoading()}`;
          }),
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['loading', true]]),
);
