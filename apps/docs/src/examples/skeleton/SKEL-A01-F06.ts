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
    featureId: 'SKEL-A01-F06',
    title: 'Zero layout shift',
    description:
      'Placeholders use the configured size, so the content loads into the same space.',
    expectedBehavior:
      'The block below the skeleton does not move when the content loads.',
    controls: [
      choice('variant', 'variant', 'card', [
        'text',
        'rect',
        'circle',
        'card',
        'list-item',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = skeleton(
        doc,
        [
          ['variant', String(values.variant)],
          ['height', '8rem'],
          ['lines', '2'],
        ],
        profile(doc),
      );
      el.loading = true;
      const below = readout(doc, 'offset: -');
      const measure = () => {
        below.textContent = `offset: ${Math.round(below.offsetTop)}px`;
      };
      target.append(
        stack(
          doc,
          el,
          below,
          action(doc, 'Complete Load', () => {
            el.setLoading(false);
            measure();
          }),
          action(doc, 'Reset Loading', () => {
            el.setLoading(true);
            measure();
          }),
        ),
      );
      measure();
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['variant', 'card'],
      ['height', '8rem'],
      ['lines', '2'],
      ['loading', true],
    ]),
);
