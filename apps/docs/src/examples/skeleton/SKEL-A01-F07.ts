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
    featureId: 'SKEL-A01-F07',
    title: 'Loading change event',
    description: 'war-loading-change reports the new and previous state.',
    expectedBehavior:
      'Every toggle adds one log line with accurate loading and previousLoading.',
    controls: [check('loading', 'Loading')],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [], profile(doc));
      el.loading = values.loading === true;
      const log = eventLog(doc);
      el.addEventListener('war-loading-change', (event) => {
        const { loading, previousLoading } = (
          event as CustomEvent<{ loading: boolean; previousLoading: boolean }>
        ).detail;
        log.add(`loading=${loading} previousLoading=${previousLoading}`);
      });
      target.append(
        stack(
          doc,
          el,
          action(doc, 'Toggle Loading', () => el.setLoading(!el.isLoading())),
          log.element,
        ),
      );
    },
  },
  (frame) => skeletonSource(frame, '', [['loading', true]]),
);
