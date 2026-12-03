import {
  apply,
  choice,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A01-F10',
    title: 'Overflow handling modes',
    description:
      'overflow chooses between visible, hidden, clip, auto and scroll.',
    expectedBehavior:
      'The container applies the chosen overflow behavior immediately.',
    controls: [
      choice('overflow', 'Overflow', 'auto', [
        'visible',
        'auto',
        'scroll',
        'hidden',
        'clip',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['max-height', '200px']], 10);
      apply(element, values, ['overflow']);
      target.append(element);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['max-height', '200px'],
      ['overflow', 'auto'],
    ]),
);
