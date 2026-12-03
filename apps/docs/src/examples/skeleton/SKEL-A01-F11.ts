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
    featureId: 'SKEL-A01-F11',
    title: 'Repeated items',
    description: 'count repeats the placeholder item.',
    expectedBehavior:
      'The chosen number of items is rendered with equal spacing.',
    controls: [
      num('count', 'count', 3, 1, 8),
      choice('variant', 'variant', 'list-item', ['list-item', 'text', 'card']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      target.append(
        skeleton(doc, [
          ['loading', true],
          ['count', String(values.count)],
          ['variant', String(values.variant)],
        ]),
      );
    },
  },
  (frame) =>
    skeletonSource(frame, '', [
      ['loading', true],
      ['count', '3'],
      ['variant', 'list-item'],
    ]),
);
