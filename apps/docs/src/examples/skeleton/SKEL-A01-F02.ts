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
    featureId: 'SKEL-A01-F02',
    title: 'Standalone and wrapping modes',
    description:
      'A standalone skeleton always shows placeholders; a wrapping one swaps them for its content.',
    expectedBehavior:
      'The standalone skeleton keeps its placeholders; the wrapping one switches with loading.',
    controls: [check('loading', 'Loading', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const alone = skeleton(doc, [
        ['loading', true],
        ['variant', 'card'],
        ['lines', '3'],
      ]);
      const wrap = skeleton(doc, [], profile(doc));
      wrap.loading = values.loading === true;
      target.append(
        stack(
          doc,
          alone,
          wrap,
          action(doc, 'Toggle Loading', () =>
            wrap.setLoading(!wrap.isLoading()),
          ),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['variant', 'card'],
      ['lines', '3'],
    ]),
);
