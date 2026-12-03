import {
  check,
  chipInput,
  chipInputExample,
  chipInputSourceWith,
  choice,
  logEvents,
} from '../../lib/chip-example.js';

export default chipInputExample(
  {
    featureId: 'CHIP-A02-F07',
    title: 'Duplicate handling',
    description:
      'The duplicates attribute decides what happens when a value is already present: reject (message and war-reject), merge (silently keep one), flag (add and mark the extra chip invalid) or allow. Comparison trims and collapses whitespace and ignores case unless case-sensitive is set.',
    expectedBehavior:
      'Type "Ada" again: with reject you get a message, with merge nothing changes, with flag a second, invalid chip appears. "ada" counts as a duplicate unless case sensitive is on.',
    controls: [
      choice('duplicates', 'Duplicates', 'reject', [
        'reject',
        'merge',
        'flag',
        'allow',
      ]),
      check('caseSensitive', 'Case sensitive'),
    ],
    render(target, { duplicates, caseSensitive }) {
      const doc = target.ownerDocument;
      const el = chipInput(doc, '', [
        ['label', 'Names'],
        ['value', 'Ada,Grace'],
        ['duplicates', String(duplicates)],
        ...(caseSensitive
          ? ([['case-sensitive', true]] as [string, true][])
          : []),
      ]);
      target.append(el);
      logEvents(target, el, ['war-reject', 'war-change']);
    },
  },
  (frame) =>
    chipInputSourceWith(frame, [
      ['label', 'Names'],
      ['duplicates', 'flag'],
      ['case-sensitive', true],
    ]),
);
