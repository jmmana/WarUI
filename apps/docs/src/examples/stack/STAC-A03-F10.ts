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
    featureId: 'STAC-A03-F10',
    title: 'Nested stacks with independent rhythm',
    description:
      'A stack can contain stacks; each keeps its own axis, gap, alignment and dividers, and nothing leaks into the inner items.',
    expectedBehavior:
      'Outer and inner stacks keep independent spacing and alignment.',
    controls: [
      choice('gap', 'Outer gap', 'lg', ['sm', 'md', 'lg', 'xl']),
      choice('inner-gap', 'Inner row gap', 'sm', ['xs', 'sm', 'md', 'lg']),
      check('divider', 'Outer dividers', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const outer = stack(doc, [], 0);
      apply(outer, values, ['gap', 'divider']);
      for (let i = 0; i < 3; i++) {
        const row = stack(
          doc,
          [
            ['axis', 'row'],
            ['justify', 'between'],
            ['gap', String(values['inner-gap'] ?? 'sm')],
          ],
          0,
        );
        row.append(block(doc, `Row ${i + 1}`), block(doc, 'Action'));
        outer.append(row);
      }
      target.append(box(doc, 'padding:0.5rem', outer));
    },
  },
  (frame) =>
    stackSource(
      frame,
      `\n  ${stackSource(frame, '', [
        ['axis', 'row'],
        ['justify', 'between'],
        ['gap', 'sm'],
      ])}\n`,
      [
        ['divider', true],
        ['gap', 'lg'],
      ],
    ),
);
