import {
  apply,
  check,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A02-F07',
    title: 'Multi-line wrapped alignment',
    description:
      'align-content distributes wrapped lines on the cross axis; it has no effect on a single line.',
    expectedBehavior:
      'Wrapped lines distribute along the cross axis according to align-content.',
    controls: [
      choice('align-content', 'Align content', 'stretch', [
        'stretch',
        'start',
        'center',
        'end',
        'between',
        'around',
      ]),
      check('wrap', 'Wrap', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'sm'],
          ['align', 'start'],
        ],
        10,
        Array.from({ length: 10 }, (_, i) => `Tag ${i + 1}`),
      );
      element.style.blockSize = '100%';
      apply(element, values, ['align-content', 'wrap']);
      target.append(
        box(doc, 'inline-size:18rem;block-size:14rem;padding:0.5rem', element),
      );
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['wrap', true],
      ['align-content', 'between'],
    ]),
);
