import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A08-F09',
    title: 'Typography and number styling',
    description:
      'Controls font family, `fontScale` in `rem`, and `tabular-nums` alignment for counters and line numbers without overlapping floating labels.',
    expectedBehavior:
      'Changing font family or scale updates typography cleanly with no label or gutter overlap.',
    controls: [
      choice('fontFamily', 'Font', 'sans', ['sans', 'serif', 'mono']),
      choice('fontScale', 'Scale', '1', ['0.875', '1', '1.25', '1.5']),
    ],
    render(target, { fontFamily, fontScale }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '12345.67\n89012.34', [
        ['label', 'Tabular & scaled typography'],
        ['label-placement', 'floating'],
        ['font-family', String(fontFamily)],
        ['font-scale', String(fontScale)],
        ['line-numbers', true],
        ['show-count', true],
      ]);
      const status = readout(
        doc,
        `Font: ${String(fontFamily)} | Scale: ${String(fontScale)}rem`,
      );
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '12345.67\\n89012.34', [
      ['label', 'Tabular & scaled typography'],
      ['font-family', 'mono'],
      ['font-scale', '1.25'],
      ['line-numbers', true],
    ]),
);
