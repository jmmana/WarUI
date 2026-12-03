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
    featureId: 'STAC-A02-F12',
    title: 'Empty and conditional items',
    description:
      'Placeholders that render nothing are hidden, so they add no gap and no focus stop.',
    expectedBehavior:
      'Remaining items stay aligned and spaced, and a placeholder that later gets content joins the layout.',
    controls: [
      check('slot-a', 'Slot A has content', true),
      check('slot-b', 'Slot B has content'),
      choice('align', 'Align', 'center', ['stretch', 'start', 'center', 'end']),
      choice('justify', 'Justify', 'between', [
        'start',
        'center',
        'end',
        'between',
        'around',
        'evenly',
      ]),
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
        ['First', '', ''],
      );
      element.children[1]!.textContent = values['slot-a'] ? 'Slot A' : '';
      element.children[2]!.textContent = values['slot-b'] ? 'Slot B' : '';
      apply(element, values, ['align', 'justify']);
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['justify', 'between'],
      ['align', 'center'],
    ]),
);
