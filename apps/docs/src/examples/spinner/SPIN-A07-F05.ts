import {
  card,
  check,
  choice,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F05',
    title: 'Bidirectional text isolation',
    description:
      'Wraps dynamic user-supplied spinner labels in `<bdi>` (`unicode-bidi: isolate`) so LTR tokens, version numbers, or parentheses inside RTL labels never scramble order.',
    expectedBehavior:
      'With `isolateBidi` enabled, English tokens, numbers, and parentheses render in exact token order inside RTL labels.',
    controls: [
      choice('dir', 'Direction', 'rtl', ['ltr', 'rtl']),
      check('isolateBidi', 'Isolate bidi (<bdi>)', true),
      {
        name: 'label',
        label: 'Label',
        type: 'text',
        default: 'جاري نشر build-402 (staging)',
      },
    ],
    render(target, { dir, isolateBidi, label }) {
      const doc = target.ownerDocument;
      const el = spinner(doc, [
        ['dir', String(dir)],
        ['label-placement', 'end'],
        ['label', String(label)],
        ...(isolateBidi
          ? ([] as const)
          : ([['isolate-bidi', 'false']] as const)),
      ]);
      target.append(card(doc, el));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['dir', 'rtl'],
      ['label-placement', 'end'],
      ['label', 'جاري نشر build-402 (staging)'],
    ]),
);
