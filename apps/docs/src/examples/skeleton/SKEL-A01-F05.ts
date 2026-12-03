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
    featureId: 'SKEL-A01-F05',
    title: 'Fade-in reveal',
    description:
      'Loaded content fades in; the fade is off with animated="false" and under reduced motion.',
    expectedBehavior:
      'Content fades in over fade-duration and appears at once when motion is reduced.',
    controls: [
      choice('fadeDuration', 'fade-duration (ms)', '150', ['0', '150', '300']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [['fade-duration', String(values.fadeDuration)]],
        profile(doc),
      );
      el.loading = true;
      target.append(
        stack(
          doc,
          el,
          action(doc, 'Toggle Loading', () => el.setLoading(!el.isLoading())),
        ),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['fade-duration', '150'],
      ['loading', true],
    ]),
);
