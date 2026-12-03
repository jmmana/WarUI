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
    featureId: 'SKEL-A01-F03',
    title: 'Minimum display duration',
    description:
      'The skeleton stays visible for at least min-duration, even when the data arrives at once.',
    expectedBehavior:
      'After Fast Load the skeleton remains for at least min-duration before the content appears.',
    controls: [num('minDuration', 'min-duration (ms)', 300, 0, 600)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [['min-duration', String(values.minDuration)]],
        profile(doc),
      );
      el.loading = true;
      const time = readout(doc, 'elapsed: -');
      target.append(
        stack(
          doc,
          el,
          time,
          action(doc, 'Fast Load (15ms)', async () => {
            el.setLoading(true);
            const start = performance.now();
            await wait(15);
            el.setLoading(false);
            while (el.placeholderVisible) await wait(10);
            time.textContent = `elapsed: ${Math.round(performance.now() - start)}ms`;
          }),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['min-duration', '300'],
      ['loading', true],
    ]),
);
