import {
  apply,
  choice,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A01-F11',
    title: 'Aspect ratio proportional box sizing',
    description:
      'aspect-ratio keeps the stack box proportional as its width changes.',
    expectedBehavior: 'The container keeps the selected aspect ratio.',
    controls: [
      choice('aspect-ratio', 'Aspect ratio', '16/9', [
        'none',
        '1/1',
        '4/3',
        '16/9',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['gap', 'sm'],
          ['overflow', 'auto'],
        ],
        2,
      );
      element.style.maxInlineSize = '20rem';
      apply(element, values, ['aspect-ratio']);
      target.append(element);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['aspect-ratio', '16/9'],
      ['gap', 'sm'],
    ]),
);
