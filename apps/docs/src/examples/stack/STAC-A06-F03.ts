import {
  apply,
  block,
  check,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A06-F03',
    title: 'Density',
    description:
      'density scales the default gap and padding: compact, comfortable (default) or spacious.',
    expectedBehavior: 'Gap and padding grow from compact to spacious.',
    controls: [
      choice('density', 'Density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['surface', '']], 3);
      apply(element, values, ['density']);
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) => stackSource(frame, '', [['surface', '']]),
);
