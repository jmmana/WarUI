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
    featureId: 'STAC-A03-F05',
    title: 'Vertical dividers inside horizontal stacks',
    description:
      'In a row stack, dividers are vertical bars between items; they span items of different heights.',
    expectedBehavior:
      'Vertical dividers render cleanly between items along the row axis.',
    controls: [
      check('divider', 'Divider', true),
      choice('align', 'Align', 'center', ['center', 'stretch']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['axis', 'row'],
          ['gap', 'md'],
        ],
        3,
        ['v2.4.0', 'Apache-2.0', 'Updated 2m ago'],
      );
      [28, 56, 40].forEach((height, i) => {
        (element.children[i] as HTMLElement).style.minBlockSize = `${height}px`;
      });
      apply(element, values, ['divider', 'align']);
      target.append(box(doc, 'padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['divider', true],
      ['gap', 'md'],
    ]),
);
