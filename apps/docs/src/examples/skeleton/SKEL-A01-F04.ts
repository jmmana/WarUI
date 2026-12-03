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
    featureId: 'SKEL-A01-F04',
    title: 'Delayed appearance',
    description:
      'Placeholders appear only after delay, so quick loads never flash a skeleton.',
    expectedBehavior:
      'A fetch shorter than delay shows no skeleton; a longer one does.',
    controls: [num('delay', 'delay (ms)', 150, 0, 400)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(doc, [['delay', String(values.delay)]], profile(doc));
      const fetch = async (ms: number) => {
        el.setLoading(true);
        await wait(ms);
        el.setLoading(false);
      };
      target.append(
        stack(
          doc,
          el,
          action(doc, 'Instant 60ms Fetch', () => fetch(60)),
          action(doc, 'Slow 500ms Fetch', () => fetch(500)),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['delay', '150'],
      ['loading', true],
    ]),
);
