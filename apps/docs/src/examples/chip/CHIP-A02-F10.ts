import {
  chipInput,
  chipInputExample,
  chipInputSourceWith,
  logEvents,
} from '../../lib/chip-example.js';

export default chipInputExample(
  {
    featureId: 'CHIP-A02-F10',
    title: 'Maximum chips and limits',
    description:
      'The max attribute limits the number of chips and shows a counter (n/max) that turns to the danger colour at the limit. Further entries, typed or pasted, are blocked, reported through war-reject with reason "limit" and announced. Removing a chip makes room again.',
    expectedBehavior:
      'Add chips until the counter reads 3/3; the next entry is refused with a message; remove one and add again.',
    controls: [
      {
        name: 'max',
        label: 'Maximum',
        type: 'number',
        default: 3,
        min: 0,
        max: 10,
      },
    ],
    render(target, { max }) {
      const doc = target.ownerDocument;
      const el = chipInput(doc, '', [
        ['label', 'Top skills'],
        ['max', String(max)],
        ['value', 'html,css'],
      ]);
      target.append(el);
      logEvents(target, el, ['war-reject', 'war-change']);
    },
  },
  (frame) =>
    chipInputSourceWith(frame, [
      ['label', 'Top skills'],
      ['max', '3'],
    ]),
);
