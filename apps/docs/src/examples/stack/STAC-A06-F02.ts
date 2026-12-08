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
    featureId: 'STAC-A06-F02',
    title: 'Theme override',
    description:
      'theme forces light, dark or high-contrast on one stack; auto follows the nearest data-theme ancestor or prefers-color-scheme.',
    expectedBehavior:
      'The stack repaints with the chosen theme palette without changing its children.',
    controls: [
      choice('theme', 'Theme', 'auto', [
        'auto',
        'light',
        'dark',
        'high-contrast',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['surface', ''],
          ['bordered', ''],
        ],
        3,
      );
      apply(element, values, ['theme']);
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['surface', ''],
      ['bordered', ''],
    ]),
);
